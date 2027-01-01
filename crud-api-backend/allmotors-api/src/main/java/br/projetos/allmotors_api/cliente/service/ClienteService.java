package br.projetos.allmotors_api.cliente.service;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.time.LocalDate;
import java.time.MonthDay;
import java.time.Instant;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.cliente.dto.ClienteRequest;
import br.projetos.allmotors_api.cliente.dto.ClienteResposta;
import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
import br.projetos.allmotors_api.common.exception.ConflitoException;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final UsuarioRepository usuarioRepository;
    private final AtividadeEventPublisher atividadeEventPublisher;

    @Transactional
    public ClienteResposta criar(ClienteRequest request, Usuario autenticado) {
        String cpfCnpj = normalizarDocumento(request.cpfCnpj());
        if (cpfCnpj != null) {
            if (!documentoValido(cpfCnpj)) {
                throw new ConflitoException("CPF/CNPJ inválido.");
            }
            if (clienteRepository.existsByCpfCnpj(cpfCnpj)) {
                throw new ConflitoException("Já existe um cliente cadastrado com este CPF/CNPJ.");
            }
        }
        if (request.etapaFunil() == EtapaFunil.FECHAMENTO
                || request.etapaFunil() == EtapaFunil.POS_VENDA) {
            throw new ConflitoException("Etapas finais só podem ser alcançadas pelas ações comerciais.");
        }

        Long vendedorId = !autenticado.isSomenteProprios() && request.vendedorId() != null
                ? request.vendedorId()
                : autenticado.getId();
        Usuario vendedor = usuarioRepository.findById(vendedorId)
                .filter(Usuario::isAtivo)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Vendedor não encontrado ou inativo."));

        Cliente cliente = new Cliente();
        cliente.setNome(request.nome().trim());
        cliente.setTelefone(request.telefone().trim());
        cliente.setEmail(request.email() == null ? null : request.email().trim().toLowerCase(Locale.ROOT));
        cliente.setCpfCnpj(cpfCnpj);
        cliente.setBancoPreferencia(normalizarOpcional(request.bancoPreferencia()));
        cliente.setDataNascimento(request.dataNascimento());
        cliente.setCidade(normalizarOpcional(request.cidade()));
        cliente.setOrigemLead(request.origemLead().trim());
        cliente.setEtapaFunil(request.etapaFunil() == null ? EtapaFunil.NOVO_LEAD : request.etapaFunil());
        cliente.setVendedor(vendedor);
        boolean consentimentoAlterado = aplicarConsentimentos(cliente, request);
        Cliente salvo = clienteRepository.save(cliente);
        atividadeEventPublisher.publicar(
                autenticado, salvo.getId(), TipoAtividade.LEAD_CRIADO,
                "CLIENTE", salvo.getId().toString(), "Lead criado.",
                Map.of("etapa", salvo.getEtapaFunil().name()));
        if (consentimentoAlterado) {
            publicarConsentimentoAlterado(salvo, autenticado);
        }
        return ClienteResposta.from(salvo);
    }

    @Transactional
    public ClienteResposta atualizar(UUID id, ClienteRequest request, Usuario autenticado) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
        if (autenticado.isSomenteProprios()
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }

        String cpfCnpj = normalizarDocumento(request.cpfCnpj());
        if (!documentoValido(cpfCnpj)) {
            throw new ConflitoException("CPF/CNPJ inválido.");
        }
        if (clienteRepository.existsByCpfCnpjAndIdNot(cpfCnpj, id)) {
            throw new ConflitoException("Já existe um cliente cadastrado com este CPF/CNPJ.");
        }

        cliente.setNome(request.nome().trim());
        cliente.setTelefone(request.telefone().trim());
        cliente.setEmail(request.email().trim().toLowerCase(Locale.ROOT));
        cliente.setCpfCnpj(cpfCnpj);
        cliente.setBancoPreferencia(normalizarOpcional(request.bancoPreferencia()));
        cliente.setDataNascimento(request.dataNascimento());
        cliente.setCidade(normalizarOpcional(request.cidade()));
        cliente.setOrigemLead(request.origemLead().trim());
        boolean consentimentoAlterado = aplicarConsentimentos(cliente, request);
        Cliente salvo = clienteRepository.save(cliente);
        atividadeEventPublisher.publicar(
                autenticado, salvo.getId(), TipoAtividade.LEAD_EDITADO,
                "CLIENTE", salvo.getId().toString(), "Dados do lead atualizados.",
                Map.of("camposAtualizados", List.of(
                        "nome", "telefone", "email", "cpfCnpj", "dataNascimento", "cidade", "origemLead")));
        if (consentimentoAlterado) {
            publicarConsentimentoAlterado(salvo, autenticado);
        }
        return ClienteResposta.from(salvo);
    }

    private boolean aplicarConsentimentos(Cliente cliente, ClienteRequest request) {
        boolean whatsappAnterior = cliente.isWhatsappAutorizado();
        boolean marketingAnterior = cliente.isMarketingAutorizado();
        boolean optOutAnterior = cliente.isOptOut();
        String baseLegalAnterior = cliente.getBaseLegal();

        boolean whatsappAutorizado = request.whatsappAutorizado() == null
                ? whatsappAnterior
                : request.whatsappAutorizado();
        boolean optOut = request.optOut() == null ? optOutAnterior : request.optOut();
        boolean marketingAutorizado = request.marketingAutorizado() == null
                ? marketingAnterior
                : request.marketingAutorizado();
        if (optOut) {
            marketingAutorizado = false;
        }
        String baseLegal = request.baseLegal() == null ? baseLegalAnterior : request.baseLegal();

        Instant agora = Instant.now();
        if (whatsappAutorizado && !whatsappAnterior) {
            cliente.setWhatsappAutorizadoEm(agora);
            cliente.setWhatsappOrigemAceite("CADASTRO_MANUAL");
        }
        if (marketingAutorizado && !marketingAnterior) {
            cliente.setMarketingAutorizadoEm(agora);
        }
        if (optOut && !optOutAnterior) {
            cliente.setOptOutEm(agora);
        }

        cliente.setWhatsappAutorizado(whatsappAutorizado);
        cliente.setMarketingAutorizado(marketingAutorizado);
        cliente.setOptOut(optOut);
        cliente.setBaseLegal(baseLegal);

        return whatsappAnterior != whatsappAutorizado
                || marketingAnterior != marketingAutorizado
                || optOutAnterior != optOut
                || !Objects.equals(baseLegalAnterior, baseLegal);
    }

    private void publicarConsentimentoAlterado(Cliente cliente, Usuario autenticado) {
        atividadeEventPublisher.publicar(
                autenticado, cliente.getId(), TipoAtividade.CONSENTIMENTO_ALTERADO,
                "CLIENTE", cliente.getId().toString(), "Consentimentos de contato atualizados.",
                Map.of(
                        "whatsappAutorizado", cliente.isWhatsappAutorizado(),
                        "marketingAutorizado", cliente.isMarketingAutorizado(),
                        "optOut", cliente.isOptOut()));
    }

    @Transactional(readOnly = true)
    public List<ClienteResposta> listar(Usuario autenticado) {
        List<Cliente> clientes = autenticado.isSomenteProprios()
                ? clienteRepository.findAllByVendedor_Id(autenticado.getId())
                : clienteRepository.findAll();
        return clientes.stream()
                .map(ClienteResposta::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ClienteResposta> listarAniversariantes(Usuario autenticado) {
        LocalDate hoje = LocalDate.now();
        LocalDate limite = hoje.plusDays(7);
        List<Cliente> clientes = autenticado.isSomenteProprios()
                ? clienteRepository.findAllByVendedor_Id(autenticado.getId()).stream()
                        .filter(cliente -> cliente.getDataNascimento() != null)
                        .toList()
                : clienteRepository.findAllByDataNascimentoNotNull();
        return clientes.stream()
                .filter(cliente -> estaNoIntervaloAniversario(cliente.getDataNascimento(), hoje, limite))
                .sorted((a, b) -> MonthDay.from(a.getDataNascimento()).compareTo(MonthDay.from(b.getDataNascimento())))
                .map(ClienteResposta::from)
                .toList();
    }

    private boolean estaNoIntervaloAniversario(LocalDate nascimento, LocalDate hoje, LocalDate limite) {
        MonthDay diaAniversario = MonthDay.from(nascimento);
        for (LocalDate data = hoje; !data.isAfter(limite); data = data.plusDays(1)) {
            if (MonthDay.from(data).equals(diaAniversario)) {
                return true;
            }
        }
        return false;
    }

    @Transactional
    public ClienteResposta moverEtapaFunil(UUID id, EtapaFunil novaEtapa, Usuario autenticado) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
        if (autenticado.isSomenteProprios()
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }
        EtapaFunil etapaAnterior = cliente.getEtapaFunil();
        validarTransicaoFunil(etapaAnterior, novaEtapa);
        cliente.setEtapaFunil(novaEtapa);
        Cliente salvo = clienteRepository.save(cliente);
        if (etapaAnterior != novaEtapa) {
            atividadeEventPublisher.publicar(
                    autenticado, salvo.getId(), TipoAtividade.ETAPA_ALTERADA,
                    "CLIENTE", salvo.getId().toString(), "Etapa do lead alterada.",
                    Map.of("de", etapaAnterior.name(), "para", novaEtapa.name()));
        }
        return ClienteResposta.from(salvo);
    }

    private void validarTransicaoFunil(EtapaFunil etapaAtual, EtapaFunil novaEtapa) {
        if (etapaAtual == EtapaFunil.FECHAMENTO || etapaAtual == EtapaFunil.POS_VENDA) {
            if (novaEtapa != etapaAtual) {
                throw new ConflitoException("Não é permitido retroceder um cliente que já foi fechado ou entregue.");
            }
            return;
        }
        if (novaEtapa == EtapaFunil.FECHAMENTO || novaEtapa == EtapaFunil.POS_VENDA) {
            throw new ConflitoException("Fechamento e pós-venda são atualizados pelas ações comerciais correspondentes.");
        }
        if (novaEtapa == etapaAtual) {
            return;
        }
        EtapaFunil[] etapas = EtapaFunil.values();
        int indiceAtual = java.util.Arrays.asList(etapas).indexOf(etapaAtual);
        int indiceNovo = java.util.Arrays.asList(etapas).indexOf(novaEtapa);
        if (Math.abs(indiceNovo - indiceAtual) != 1) {
            throw new ConflitoException("A etapa só pode avançar ou voltar uma posição por vez.");
        }
    }

    @Transactional
    public void excluir(UUID id, Usuario autenticado) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
        if (autenticado.isSomenteProprios()
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }
        clienteRepository.delete(cliente);
        atividadeEventPublisher.publicar(
                autenticado, cliente.getId(), TipoAtividade.LEAD_EXCLUIDO,
                "CLIENTE", cliente.getId().toString(), "Lead excluído.",
                Map.of("etapa", cliente.getEtapaFunil().name()));
    }

    private String normalizarDocumento(String documento) {
        String normalizado = normalizarOpcional(documento);
        return normalizado == null ? null : normalizado.replaceAll("\\D", "");
    }

    private String normalizarOpcional(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    private boolean documentoValido(String documento) {
        if (documento == null) return false;
        if (documento.length() == 11) return cpfValido(documento);
        if (documento.length() == 14) return cnpjValido(documento);
        return false;
    }

    private boolean cpfValido(String cpf) {
        if (cpf.chars().distinct().count() == 1) return false;
        int primeiroDigito = calcularDigitoCpf(cpf.substring(0, 9), 10);
        int segundoDigito = calcularDigitoCpf(cpf.substring(0, 10), 11);
        return cpf.charAt(9) - '0' == primeiroDigito
                && cpf.charAt(10) - '0' == segundoDigito;
    }

    private int calcularDigitoCpf(String numeros, int pesoInicial) {
        int soma = 0;
        for (int i = 0; i < numeros.length(); i++) {
            soma += (numeros.charAt(i) - '0') * (pesoInicial - i);
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }

    private boolean cnpjValido(String cnpj) {
        if (cnpj.chars().distinct().count() == 1) return false;
        int primeiro = calcularDigitoCnpj(cnpj.substring(0, 12), new int[]{5,4,3,2,9,8,7,6,5,4,3,2});
        int segundo = calcularDigitoCnpj(cnpj.substring(0, 13), new int[]{6,5,4,3,2,9,8,7,6,5,4,3,2});
        return cnpj.charAt(12) - '0' == primeiro
                && cnpj.charAt(13) - '0' == segundo;
    }

    private int calcularDigitoCnpj(String numeros, int[] pesos) {
        int soma = 0;
        for (int i = 0; i < numeros.length(); i++) {
            soma += (numeros.charAt(i) - '0') * pesos[i];
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}

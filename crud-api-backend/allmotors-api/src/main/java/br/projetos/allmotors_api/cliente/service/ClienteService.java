package br.projetos.allmotors_api.cliente.service;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.cliente.dto.ClienteRequest;
import br.projetos.allmotors_api.cliente.dto.ClienteResposta;
import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.ConflitoException;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final UsuarioRepository usuarioRepository;

    @Transactional
    public ClienteResposta criar(ClienteRequest request, Usuario autenticado) {
        String cpfCnpj = normalizarDocumento(request.cpfCnpj());
        if (cpfCnpj != null && clienteRepository.existsByCpfCnpj(cpfCnpj)) {
            throw new ConflitoException("Já existe um cliente cadastrado com este CPF/CNPJ.");
        }

        Long vendedorId = autenticado.getPerfil() == Perfil.ADMIN && request.vendedorId() != null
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
        cliente.setCidade(normalizarOpcional(request.cidade()));
        cliente.setOrigemLead(request.origemLead().trim());
        cliente.setEtapaFunil(request.etapaFunil() == null ? EtapaFunil.NOVO_LEAD : request.etapaFunil());
        cliente.setVendedor(vendedor);
        return ClienteResposta.from(clienteRepository.save(cliente));
    }

    @Transactional(readOnly = true)
    public List<ClienteResposta> listar(Usuario autenticado) {
        List<Cliente> clientes = autenticado.getPerfil() == Perfil.ADMIN
                ? clienteRepository.findAll()
                : clienteRepository.findAllByVendedor_Id(autenticado.getId());
        return clientes.stream()
                .map(ClienteResposta::from)
                .toList();
    }

    @Transactional
    public ClienteResposta moverEtapaFunil(UUID id, EtapaFunil novaEtapa, Usuario autenticado) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
        if (autenticado.getPerfil() != Perfil.ADMIN
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }
        validarTransicaoFunil(cliente.getEtapaFunil(), novaEtapa);
        cliente.setEtapaFunil(novaEtapa);
        return ClienteResposta.from(clienteRepository.save(cliente));
    }

    private void validarTransicaoFunil(EtapaFunil etapaAtual, EtapaFunil novaEtapa) {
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
        if (autenticado.getPerfil() != Perfil.ADMIN
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }
        clienteRepository.delete(cliente);
    }

    private String normalizarDocumento(String documento) {
        String normalizado = normalizarOpcional(documento);
        return normalizado == null ? null : normalizado.replaceAll("[.\\-/\\s]", "");
    }

    private String normalizarOpcional(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }
}

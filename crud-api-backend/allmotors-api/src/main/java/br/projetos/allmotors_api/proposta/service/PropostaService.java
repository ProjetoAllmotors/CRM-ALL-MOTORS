package br.projetos.allmotors_api.proposta.service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.catalogo.repository.CatalogoVeiculoRepository;
import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.common.exception.ConflitoException;
import br.projetos.allmotors_api.common.exception.RegraNegocioException;
import br.projetos.allmotors_api.proposta.dto.PropostaRequest;
import br.projetos.allmotors_api.proposta.dto.PropostaResposta;
import br.projetos.allmotors_api.proposta.model.Proposta;
import br.projetos.allmotors_api.proposta.model.PropostaStatus;
import br.projetos.allmotors_api.proposta.repository.PropostaRepository;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PropostaService {

    private final PropostaRepository propostaRepository;
    private final ClienteRepository clienteRepository;
    private final CatalogoVeiculoRepository veiculoRepository;
    private final UsuarioRepository usuarioRepository;
    private final AtividadeEventPublisher atividadeEventPublisher;

    @Transactional
    public PropostaResposta gerarProposta(PropostaRequest request, Usuario autenticado) {
        var cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
        if (autenticado.isSomenteProprios()
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }

        var veiculo = veiculoRepository.findById(request.veiculoId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Veículo não encontrado no catálogo."));
        if (!veiculo.getAtivo() || veiculo.getEstoqueDisponivel() <= 0) {
            throw new RegraNegocioException("Modelo indisponível em estoque para nova proposta.");
        }
        if (request.valorEntrada().compareTo(veiculo.getPrecoSugerido()) >= 0) {
            throw new RegraNegocioException("O valor de entrada deve ser menor que o preço do veículo.");
        }

        Usuario vendedor = autenticado;
        if (!autenticado.isSomenteProprios() && cliente.getVendedor() != null) {
            vendedor = cliente.getVendedor();
        }
        vendedor = usuarioRepository.findById(vendedor.getId())
                .filter(Usuario::isAtivo)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Vendedor não encontrado ou inativo."));

        BigDecimal saldoFinanciado = veiculo.getPrecoSugerido().subtract(request.valorEntrada());
        BigDecimal valorParcela = calcularTabelaPrice(
                saldoFinanciado, request.taxaJurosMensal(), request.parcelas());
        BigDecimal valorTotal = request.valorEntrada()
                .add(valorParcela.multiply(BigDecimal.valueOf(request.parcelas())))
                .setScale(2, RoundingMode.HALF_UP);

        cliente.setEtapaFunil(EtapaFunil.PROPOSTA);
        Proposta proposta = new Proposta();
        proposta.setCliente(cliente);
        proposta.setVeiculo(veiculo);
        proposta.setVendedor(vendedor);
        proposta.setValorEntrada(request.valorEntrada().setScale(2, RoundingMode.HALF_UP));
        proposta.setParcelas(request.parcelas());
        proposta.setValorParcela(valorParcela);
        proposta.setValorTotal(valorTotal);
        proposta.setStatus(PropostaStatus.EM_ANALISE);
        Proposta salva = propostaRepository.save(proposta);
        atividadeEventPublisher.publicar(
                autenticado, cliente.getId(), TipoAtividade.PROPOSTA_CRIADA,
                "PROPOSTA", salva.getId().toString(), "Proposta criada.",
                Map.of("status", salva.getStatus().name()));
        return PropostaResposta.from(salva);
    }

    @Transactional(readOnly = true)
    public List<PropostaResposta> listar(Usuario autenticado) {
        var propostas = autenticado.isSomenteProprios()
                ? propostaRepository.findAllByVendedor_IdOrderByCriadoEmDesc(autenticado.getId())
                : propostaRepository.findAllByOrderByCriadoEmDesc();
        return propostas.stream()
                .map(PropostaResposta::from)
                .toList();
    }

    @Transactional
    public PropostaResposta atualizarStatus(UUID id, PropostaStatus status, Usuario autenticado) {
        var proposta = propostaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Proposta não encontrada."));
        if (autenticado.isSomenteProprios()
                && !proposta.getVendedor().getId().equals(autenticado.getId())) {
            throw new RecursoNaoEncontradoException("Proposta não encontrada.");
        }
        if (proposta.getStatus() == PropostaStatus.CONVERTIDA) {
            throw new ConflitoException("Proposta convertida não pode alterar o status.");
        }
        if (status == PropostaStatus.CONVERTIDA) {
            throw new ConflitoException("Use o fechamento de pedido para converter uma proposta.");
        }
        PropostaStatus statusAnterior = proposta.getStatus();
        proposta.setStatus(status);
        propostaRepository.save(proposta);
        if (statusAnterior != status) {
            TipoAtividade tipo = status == PropostaStatus.APROVADA
                    ? TipoAtividade.PROPOSTA_ACEITA
                    : TipoAtividade.PROPOSTA_ATUALIZADA;
            atividadeEventPublisher.publicar(
                    autenticado, proposta.getCliente().getId(), tipo,
                    "PROPOSTA", proposta.getId().toString(), "Status da proposta atualizado.",
                    Map.of("de", statusAnterior.name(), "para", status.name()));
        }
        return PropostaResposta.from(proposta);
    }

    BigDecimal calcularTabelaPrice(BigDecimal principal, BigDecimal taxa, int parcelas) {
        if (taxa.signum() == 0) {
            return principal.divide(BigDecimal.valueOf(parcelas), 2, RoundingMode.HALF_UP);
        }

        MathContext precisao = MathContext.DECIMAL128;
        BigDecimal fator = BigDecimal.ONE.add(taxa, precisao).pow(parcelas, precisao);
        BigDecimal numerador = principal.multiply(taxa, precisao).multiply(fator, precisao);
        BigDecimal denominador = fator.subtract(BigDecimal.ONE, precisao);
        return numerador.divide(denominador, 2, RoundingMode.HALF_UP);
    }
}

package br.projetos.allmotors_api.pedido.service;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
import br.projetos.allmotors_api.catalogo.repository.CatalogoVeiculoRepository;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.ConflitoException;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.common.exception.RegraNegocioException;
import br.projetos.allmotors_api.pedido.model.Pedido;
import br.projetos.allmotors_api.pedido.repository.PedidoRepository;
import br.projetos.allmotors_api.pedido.dto.PedidoResposta;
import br.projetos.allmotors_api.proposta.model.PropostaStatus;
import br.projetos.allmotors_api.proposta.repository.PropostaRepository;
import br.projetos.allmotors_api.usuario.model.Usuario;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final PropostaRepository propostaRepository;
    private final CatalogoVeiculoRepository veiculoRepository;
    private final ClienteRepository clienteRepository;
    private final AtividadeEventPublisher atividadeEventPublisher;

    @Transactional(readOnly = true)
    public List<PedidoResposta> listar(Usuario autenticado) {
        List<Pedido> pedidos = autenticado.isSomenteProprios()
                ? pedidoRepository.findAllByVendedor_IdOrderByDataFaturamentoDesc(autenticado.getId())
                : pedidoRepository.findAllByOrderByDataFaturamentoDesc();
        return pedidos.stream().map(PedidoResposta::from).toList();
    }

    @Transactional
    public Pedido fecharPedido(UUID propostaId, String formaPagamento, Usuario autenticado) {
        if (pedidoRepository.existsByPropostaId(propostaId)) {
            throw new ConflitoException("Esta proposta já foi convertida em pedido.");
        }

        var proposta = propostaRepository.findById(propostaId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Proposta não encontrada."));
        if (autenticado.isSomenteProprios()
                && !proposta.getVendedor().getId().equals(autenticado.getId())) {
            throw new RecursoNaoEncontradoException("Proposta não encontrada.");
        }

        if (proposta.getStatus() == PropostaStatus.CONVERTIDA) {
            throw new ConflitoException("Esta proposta já foi convertida em pedido.");
        }

        var veiculo = proposta.getVeiculo();
        if (veiculo.getEstoqueDisponivel() <= 0) {
            throw new RegraNegocioException(
                    "Estoque esgotado para o modelo " + veiculo.getModelo() + ".");
        }

        veiculo.setEstoqueDisponivel(veiculo.getEstoqueDisponivel() - 1);
        veiculoRepository.save(veiculo);

        proposta.setStatus(PropostaStatus.CONVERTIDA);
        propostaRepository.save(proposta);

        var cliente = proposta.getCliente();
        cliente.setEtapaFunil(EtapaFunil.FECHAMENTO);
        clienteRepository.save(cliente);

        Pedido pedido = Pedido.builder()
                .proposta(proposta)
                .cliente(cliente)
                .veiculo(veiculo)
                .vendedor(proposta.getVendedor())
                .valorFinal(proposta.getValorTotal())
                .formaPagamento(formaPagamento)
                .statusEntrega("AGUARDANDO_FATURAMENTO")
                .build();

        Pedido salvo = pedidoRepository.save(pedido);
        atividadeEventPublisher.publicar(
                autenticado, cliente.getId(), TipoAtividade.PEDIDO_CRIADO,
                "PEDIDO", salvo.getId().toString(), "Pedido criado.",
                Map.of("status", salvo.getStatusEntrega()));
        return salvo;
    }

    @Transactional
    public Pedido confirmarEntrega(UUID pedidoId, Usuario autenticado) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado."));
        if (autenticado.isSomenteProprios()
                && !pedido.getVendedor().getId().equals(autenticado.getId())) {
            throw new RecursoNaoEncontradoException("Pedido não encontrado.");
        }

        String statusAnterior = pedido.getStatusEntrega();
        pedido.setStatusEntrega("ENTREGUE");
        pedido.setDataEntrega(LocalDateTime.now());

        var cliente = pedido.getCliente();
        cliente.setEtapaFunil(EtapaFunil.POS_VENDA);
        clienteRepository.save(cliente);

        Pedido salvo = pedidoRepository.save(pedido);
        atividadeEventPublisher.publicar(
                autenticado, cliente.getId(), TipoAtividade.PEDIDO_ATUALIZADO,
                "PEDIDO", salvo.getId().toString(), "Entrega do pedido confirmada.",
                Map.of("de", statusAnterior, "para", salvo.getStatusEntrega()));
        return salvo;
    }
}

package br.projetos.allmotors_api.pedido.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import br.projetos.allmotors_api.pedido.model.Pedido;

public record PedidoResposta(
        UUID id,
        Long numeroPedido,
        UUID propostaId,
        UUID clienteId,
        String clienteNome,
        UUID veiculoId,
        String veiculoModelo,
        Long vendedorId,
        String vendedorNome,
        BigDecimal valorFinal,
        String formaPagamento,
        String statusEntrega,
        LocalDateTime dataFaturamento,
        LocalDateTime dataEntrega) {

    public static PedidoResposta from(Pedido pedido) {
        return new PedidoResposta(
                pedido.getId(),
                pedido.getNumeroPedido(),
                pedido.getProposta().getId(),
                pedido.getCliente().getId(),
                pedido.getCliente().getNome(),
                pedido.getVeiculo().getId(),
                pedido.getVeiculo().getModelo(),
                pedido.getVendedor().getId(),
                pedido.getVendedor().getNome(),
                pedido.getValorFinal(),
                pedido.getFormaPagamento(),
                pedido.getStatusEntrega(),
                pedido.getDataFaturamento(),
                pedido.getDataEntrega());
    }
}

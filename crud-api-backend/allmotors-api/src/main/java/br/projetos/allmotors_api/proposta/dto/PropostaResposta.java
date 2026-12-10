package br.projetos.allmotors_api.proposta.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import br.projetos.allmotors_api.proposta.model.Proposta;
import br.projetos.allmotors_api.proposta.model.PropostaStatus;

public record PropostaResposta(
        UUID id,
        UUID clienteId,
        String clienteNome,
        String clienteCpfCnpj,
        String clienteBancoPreferencia,
        UUID veiculoId,
        String veiculoModelo,
        Long vendedorId,
        String vendedorNome,
        BigDecimal valorEntrada,
        Integer parcelas,
        BigDecimal valorParcela,
        BigDecimal valorTotal,
        PropostaStatus status,
        LocalDateTime criadoEm) {

    public static PropostaResposta from(Proposta proposta) {
        return new PropostaResposta(
                proposta.getId(),
                proposta.getCliente().getId(),
                proposta.getCliente().getNome(),
                proposta.getCliente().getCpfCnpj(),
                proposta.getCliente().getBancoPreferencia(),
                proposta.getVeiculo().getId(),
                proposta.getVeiculo().getModelo(),
                proposta.getVendedor().getId(),
                proposta.getVendedor().getNome(),
                proposta.getValorEntrada(),
                proposta.getParcelas(),
                proposta.getValorParcela(),
                proposta.getValorTotal(),
                proposta.getStatus(),
                proposta.getCriadoEm());
    }
}

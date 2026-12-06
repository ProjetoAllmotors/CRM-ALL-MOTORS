package br.projetos.allmotors_api.testride.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import br.projetos.allmotors_api.testride.model.TestRide;
import br.projetos.allmotors_api.testride.model.TestRideStatus;

public record TestRideResposta(
        UUID id,
        UUID clienteId,
        String clienteNome,
        UUID veiculoId,
        String veiculoModelo,
        Long vendedorId,
        String vendedorNome,
        LocalDateTime dataAgendada,
        TestRideStatus status,
        String observacoes,
        LocalDateTime criadoEm) {

    public static TestRideResposta from(TestRide testRide) {
        return new TestRideResposta(
                testRide.getId(),
                testRide.getCliente().getId(),
                testRide.getCliente().getNome(),
                testRide.getVeiculo().getId(),
                testRide.getVeiculo().getModelo(),
                testRide.getVendedor() == null ? null : testRide.getVendedor().getId(),
                testRide.getVendedor() == null ? null : testRide.getVendedor().getNome(),
                testRide.getDataAgendada(),
                testRide.getStatus(),
                testRide.getObservacoes(),
                testRide.getCriadoEm());
    }
}

package br.projetos.allmotors_api.testride.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TestRideRequest(
        @NotNull UUID clienteId,
        @NotNull UUID veiculoId,
        @NotNull LocalDateTime dataAgendada,
        @Size(max = 5000) String observacoes) {
}

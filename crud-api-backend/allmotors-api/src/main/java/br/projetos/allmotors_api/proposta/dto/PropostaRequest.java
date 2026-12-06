package br.projetos.allmotors_api.proposta.dto;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record PropostaRequest(
        @NotNull UUID clienteId,
        @NotNull UUID veiculoId,
        @NotNull @PositiveOrZero BigDecimal valorEntrada,
        @NotNull @Min(1) @Max(60) Integer parcelas,
        @NotNull @DecimalMin("0.0") BigDecimal taxaJurosMensal) {
}

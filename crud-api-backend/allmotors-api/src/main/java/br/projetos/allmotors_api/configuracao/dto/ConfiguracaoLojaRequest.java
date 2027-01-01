package br.projetos.allmotors_api.configuracao.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ConfiguracaoLojaRequest(
        @NotNull @Min(0) @Max(100) Integer descontoAlcadaPct,
        @NotNull @Min(1) Integer validadePropostaDias,
        @NotNull @Min(1) Integer prazoReservaDias,
        @NotNull @Min(1) Integer slaPrimeiraRespostaMin,
        @NotNull @Min(1) Integer slaP1Horas,
        @NotNull @Min(1) Integer slaP2Horas,
        @NotNull @Min(1) Integer slaP3Horas
) {
}

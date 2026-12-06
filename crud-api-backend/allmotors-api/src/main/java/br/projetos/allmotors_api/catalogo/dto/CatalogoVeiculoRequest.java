package br.projetos.allmotors_api.catalogo.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record CatalogoVeiculoRequest(
        @NotBlank @Size(max = 100) String modelo,
        @NotBlank @Size(max = 50) String categoria,
        @NotNull @Positive Integer autonomiaKm,
        @NotNull @Positive Integer velocidadeMaxKmh,
        @NotNull @Positive BigDecimal precoSugerido,
        @NotNull @PositiveOrZero Integer estoqueDisponivel,
        Boolean ativo) {
}

package br.projetos.allmotors_api.followup.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record FollowupRequest(
        @NotNull UUID clienteId,
        @NotBlank @Size(max = 150) String titulo,
        @NotBlank @Size(max = 30) String canal,
        @NotNull LocalDateTime agendadoPara) {
}

package br.projetos.allmotors_api.usuario.dto;

import jakarta.validation.constraints.NotNull;

public record UsuarioStatusRequest(@NotNull Boolean ativo) {}
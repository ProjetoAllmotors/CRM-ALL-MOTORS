package br.projetos.allmotors_api.usuario.dto;

import br.projetos.allmotors_api.perfil.Perfil;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UsuarioCriacaoRequest(
        @NotBlank @Size(max = 120) String nome,
        @NotBlank @Email @Size(max = 160) String email,
        @NotBlank @Size(min = 8, max = 72) String senha,
        @NotNull Perfil perfil,
        @Pattern(regexp = "^\\+?[0-9()\\s-]{8,20}$", message = "telefone inválido") String telefone
) {}

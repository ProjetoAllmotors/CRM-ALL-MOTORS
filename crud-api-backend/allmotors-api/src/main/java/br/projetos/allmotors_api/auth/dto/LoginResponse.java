package br.projetos.allmotors_api.auth.dto;

import br.projetos.allmotors_api.usuario.dto.UsuarioResposta;

public record LoginResponse(
        String token,
        String tipo,
        UsuarioResposta usuario) {
}

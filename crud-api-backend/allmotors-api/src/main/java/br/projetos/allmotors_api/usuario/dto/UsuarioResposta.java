package br.projetos.allmotors_api.usuario.dto;

import java.time.Instant;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;

public record UsuarioResposta(
        Long id,
        String nome,
        String email,
        Perfil perfil,
        String telefone,
        boolean ativo,
        Instant criadoEm,
        Instant alteradoEm
) {
    public static UsuarioResposta from(Usuario u) {
        return new UsuarioResposta(
                u.getId(), u.getNome(), u.getEmail(), u.getPerfil(),
                u.getTelefone(), u.isAtivo(), u.getCriadoEm(), u.getAlteradoEm());
    }
}
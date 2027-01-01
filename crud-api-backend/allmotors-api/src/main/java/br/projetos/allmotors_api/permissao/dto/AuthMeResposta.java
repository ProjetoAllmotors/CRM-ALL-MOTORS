package br.projetos.allmotors_api.permissao.dto;

import java.util.Map;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.permissao.ModuloPermissao;
import br.projetos.allmotors_api.usuario.model.Usuario;

public record AuthMeResposta(
        Long id,
        String nome,
        String email,
        Perfil perfil,
        boolean somenteProprios,
        Map<ModuloPermissao, Integer> permissoes
) {
    public static AuthMeResposta from(Usuario usuario, PerfilPermissoesResposta permissoes) {
        return new AuthMeResposta(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getPerfil(),
                permissoes.somenteProprios(),
                permissoes.permissoes());
    }
}

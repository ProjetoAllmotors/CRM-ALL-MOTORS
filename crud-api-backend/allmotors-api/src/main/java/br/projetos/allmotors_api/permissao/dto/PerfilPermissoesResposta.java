package br.projetos.allmotors_api.permissao.dto;

import java.util.Map;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.permissao.ModuloPermissao;

public record PerfilPermissoesResposta(
        Perfil perfil,
        boolean somenteProprios,
        Map<ModuloPermissao, Integer> permissoes
) {
}

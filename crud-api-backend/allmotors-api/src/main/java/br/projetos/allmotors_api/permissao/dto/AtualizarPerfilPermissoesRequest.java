package br.projetos.allmotors_api.permissao.dto;

import java.util.Map;

import br.projetos.allmotors_api.permissao.ModuloPermissao;
import jakarta.validation.constraints.NotNull;

public record AtualizarPerfilPermissoesRequest(
        @NotNull Boolean somenteProprios,
        @NotNull Map<ModuloPermissao, Integer> permissoes
) {
}

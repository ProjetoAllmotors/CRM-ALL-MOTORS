package br.projetos.allmotors_api.permissao.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.permissao.dto.AtualizarPerfilPermissoesRequest;
import br.projetos.allmotors_api.permissao.dto.PerfilPermissoesResposta;
import br.projetos.allmotors_api.permissao.service.PerfilPermissaoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/permissoes")
@RequiredArgsConstructor
public class PerfilPermissaoController {

    private final PerfilPermissaoService service;

    @GetMapping
    public List<PerfilPermissoesResposta> listar() {
        return service.listar();
    }

    @PutMapping("/{perfil}")
    public PerfilPermissoesResposta atualizar(
            @PathVariable Perfil perfil,
            @Valid @RequestBody AtualizarPerfilPermissoesRequest request) {
        return service.atualizar(perfil, request);
    }
}

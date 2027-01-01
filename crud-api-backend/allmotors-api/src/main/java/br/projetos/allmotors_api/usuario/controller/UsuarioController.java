package br.projetos.allmotors_api.usuario.controller;

import java.net.URI;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.common.dto.PaginaResposta;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.dto.RedefinirSenhaRequest;
import br.projetos.allmotors_api.usuario.dto.UsuarioAtualizacaoRequest;
import br.projetos.allmotors_api.usuario.dto.UsuarioCriacaoRequest;
import br.projetos.allmotors_api.usuario.dto.UsuarioResposta;
import br.projetos.allmotors_api.usuario.dto.UsuarioStatusRequest;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping({"/api/usuarios", "/api/v1/usuarios"})
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService service;

    @PostMapping
    public ResponseEntity<UsuarioResposta> criar(
            @Valid @RequestBody UsuarioCriacaoRequest req,
            @AuthenticationPrincipal Usuario operador) {
        UsuarioResposta criado = service.criar(req, operador.getId());
        return ResponseEntity.created(URI.create("/api/usuarios/" + criado.id())).body(criado);
    }

    @GetMapping
    public PaginaResposta<?> listar(
            @RequestParam(required = false) String termo,
            @RequestParam(required = false) Perfil perfil,
            @RequestParam(required = false) Boolean ativo,
            @RequestParam(defaultValue = "false") boolean incluirInativos,
            @AuthenticationPrincipal Usuario operador,
            @PageableDefault(size = 20, sort = "nome") Pageable pageable) {
        if (operador.getPerfil() == Perfil.GERENTE) {
            if (!incluirInativos) {
                throw new AccessDeniedException("Gerentes só podem consultar nomes para auditoria.");
            }
            return service.listarNomesParaAtividades(pageable);
        }
        if (incluirInativos) {
            return service.listarNomesParaAtividades(pageable);
        }
        return service.listar(termo, perfil, ativo, pageable);
    }

    @GetMapping("/{id}")
    public UsuarioResposta buscar(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @PutMapping("/{id}")
    public UsuarioResposta atualizar(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioAtualizacaoRequest req,
            @AuthenticationPrincipal Usuario operador) {
        return service.atualizar(id, req, operador.getId());
    }

    @PatchMapping("/{id}/status")
    public UsuarioResposta alterarStatus(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioStatusRequest req,
            @AuthenticationPrincipal Usuario operador) {
        return service.alterarStatus(id, req.ativo(), operador.getId());
    }

    @PatchMapping("/{id}/senha")
    public ResponseEntity<Void> redefinirSenha(
            @PathVariable Long id,
            @Valid @RequestBody RedefinirSenhaRequest req,
            @AuthenticationPrincipal Usuario operador) {
        service.redefinirSenha(id, req.novaSenha(), operador.getId());
        return ResponseEntity.noContent().build();
    }
}

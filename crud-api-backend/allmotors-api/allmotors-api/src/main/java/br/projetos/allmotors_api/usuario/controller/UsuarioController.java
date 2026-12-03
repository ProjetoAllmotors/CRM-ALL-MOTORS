package br.projetos.allmotors_api.usuario.controller;

import java.net.URI;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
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
import br.projetos.allmotors_api.usuario.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService service;

    // TEMPORÁRIO (Fase 1): o id de quem executa a ação vem neste cabeçalho.
    // Na Fase 2 será obtido do token JWT autenticado.
    @PostMapping
    public ResponseEntity<UsuarioResposta> criar(
            @Valid @RequestBody UsuarioCriacaoRequest req,
            @RequestHeader(value = "X-Operador-Id", required = false) Long operadorId) {
        UsuarioResposta criado = service.criar(req, operadorId);
        return ResponseEntity.created(URI.create("/api/usuarios/" + criado.id())).body(criado);
    }

    @GetMapping
    public PaginaResposta<UsuarioResposta> listar(
            @RequestParam(required = false) String termo,
            @RequestParam(required = false) Perfil perfil,
            @RequestParam(required = false) Boolean ativo,
            @PageableDefault(size = 20, sort = "nome") Pageable pageable) {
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
            @RequestHeader(value = "X-Operador-Id", required = false) Long operadorId) {
        return service.atualizar(id, req, operadorId);
    }

    @PatchMapping("/{id}/status")
    public UsuarioResposta alterarStatus(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioStatusRequest req,
            @RequestHeader(value = "X-Operador-Id", required = false) Long operadorId) {
        return service.alterarStatus(id, req.ativo(), operadorId);
    }

    @PatchMapping("/{id}/senha")
    public ResponseEntity<Void> redefinirSenha(
            @PathVariable Long id,
            @Valid @RequestBody RedefinirSenhaRequest req,
            @RequestHeader(value = "X-Operador-Id", required = false) Long operadorId) {
        service.redefinirSenha(id, req.novaSenha(), operadorId);
        return ResponseEntity.noContent().build();
    }
}

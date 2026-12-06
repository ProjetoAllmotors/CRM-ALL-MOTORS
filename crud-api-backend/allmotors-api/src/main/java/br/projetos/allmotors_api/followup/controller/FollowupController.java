package br.projetos.allmotors_api.followup.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.followup.dto.FollowupRequest;
import br.projetos.allmotors_api.followup.dto.FollowupResposta;
import br.projetos.allmotors_api.followup.service.FollowupService;
import br.projetos.allmotors_api.usuario.model.Usuario;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/followups")
@RequiredArgsConstructor
public class FollowupController {

    private final FollowupService service;

    @GetMapping
    public ResponseEntity<List<FollowupResposta>> listar(
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.listar(autenticado));
    }

    @PostMapping
    public ResponseEntity<FollowupResposta> criar(
            @Valid @RequestBody FollowupRequest request,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.criar(request, autenticado));
    }

    @PatchMapping("/{followupId}/concluir")
    public ResponseEntity<FollowupResposta> concluir(
            @PathVariable UUID followupId,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.concluir(followupId, autenticado));
    }
}

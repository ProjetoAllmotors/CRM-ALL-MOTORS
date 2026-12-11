package br.projetos.allmotors_api.testride.controller;

import java.net.URI;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import br.projetos.allmotors_api.testride.dto.TestRideRequest;
import br.projetos.allmotors_api.testride.dto.TestRideResposta;
import br.projetos.allmotors_api.testride.service.TestRideService;
import br.projetos.allmotors_api.testride.model.TestRideStatus;
import br.projetos.allmotors_api.usuario.model.Usuario;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/test-rides")
@RequiredArgsConstructor
public class TestRideController {

    private final TestRideService service;

    @PostMapping
    public ResponseEntity<TestRideResposta> agendar(
            @Valid @RequestBody TestRideRequest request,
            @AuthenticationPrincipal Usuario autenticado) {
        TestRideResposta criado = service.agendar(request, autenticado);
        return ResponseEntity.created(URI.create("/api/v1/test-rides/" + criado.id())).body(criado);
    }

    @GetMapping
    public ResponseEntity<List<TestRideResposta>> listar(@AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.listar(autenticado));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<TestRideResposta> atualizarStatus(
            @PathVariable UUID id,
            @RequestParam TestRideStatus status,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.atualizarStatus(id, status, autenticado));
    }
}

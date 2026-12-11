package br.projetos.allmotors_api.proposta.controller;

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

import br.projetos.allmotors_api.proposta.dto.PropostaRequest;
import br.projetos.allmotors_api.proposta.dto.PropostaResposta;
import br.projetos.allmotors_api.proposta.service.PropostaService;
import br.projetos.allmotors_api.proposta.model.PropostaStatus;
import br.projetos.allmotors_api.usuario.model.Usuario;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/propostas")
@RequiredArgsConstructor
public class PropostaController {

    private final PropostaService service;

    @PostMapping
    public ResponseEntity<PropostaResposta> criar(
            @Valid @RequestBody PropostaRequest request,
            @AuthenticationPrincipal Usuario autenticado) {
        PropostaResposta criada = service.gerarProposta(request, autenticado);
        return ResponseEntity.created(URI.create("/api/v1/propostas/" + criada.id())).body(criada);
    }

    @GetMapping
    public ResponseEntity<List<PropostaResposta>> listar(@AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.listar(autenticado));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<PropostaResposta> atualizarStatus(
            @PathVariable UUID id,
            @RequestParam PropostaStatus status,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.atualizarStatus(id, status, autenticado));
    }
}

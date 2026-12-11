package br.projetos.allmotors_api.encerramento.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.encerramento.dto.EncerramentoLeadRequest;
import br.projetos.allmotors_api.encerramento.dto.EncerramentoLeadResposta;
import br.projetos.allmotors_api.encerramento.service.EncerramentoLeadService;
import br.projetos.allmotors_api.usuario.model.Usuario;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/encerramentos")
@RequiredArgsConstructor
public class EncerramentoController {
    private final EncerramentoLeadService service;

    @PostMapping
    public ResponseEntity<EncerramentoLeadResposta> registrar(
            @Valid @RequestBody EncerramentoLeadRequest request,
            @AuthenticationPrincipal Usuario autenticado) {
        EncerramentoLeadResposta criada = service.registrar(request, autenticado);
        return ResponseEntity.created(URI.create("/api/v1/encerramentos/" + criada.id())).body(criada);
    }

    @GetMapping
    public ResponseEntity<List<EncerramentoLeadResposta>> listar(
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.listar(autenticado));
    }
}

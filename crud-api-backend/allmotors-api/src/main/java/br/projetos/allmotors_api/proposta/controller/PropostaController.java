package br.projetos.allmotors_api.proposta.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.proposta.dto.PropostaRequest;
import br.projetos.allmotors_api.proposta.dto.PropostaResposta;
import br.projetos.allmotors_api.proposta.service.PropostaService;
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
}

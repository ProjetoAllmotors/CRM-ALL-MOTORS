package br.projetos.allmotors_api.cliente.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;

import br.projetos.allmotors_api.cliente.dto.ClienteRequest;
import br.projetos.allmotors_api.cliente.dto.ClienteResposta;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.service.ClienteService;
import br.projetos.allmotors_api.usuario.model.Usuario;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/clientes")
@RequiredArgsConstructor
public class ClienteController {

    private final ClienteService clienteService;

    @PostMapping
    public ResponseEntity<ClienteResposta> criar(
            @Valid @RequestBody ClienteRequest request,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.status(HttpStatus.CREATED).body(clienteService.criar(request, autenticado));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClienteResposta> atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody ClienteRequest request,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(clienteService.atualizar(id, request, autenticado));
    }

    @GetMapping
    public ResponseEntity<List<ClienteResposta>> listar(@AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(clienteService.listar(autenticado));
    }

    @GetMapping("/aniversariantes")
    public ResponseEntity<List<ClienteResposta>> aniversariantes(
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(clienteService.listarAniversariantes(autenticado));
    }

    @PatchMapping("/{id}/etapa")
    public ResponseEntity<ClienteResposta> moverEtapa(
            @PathVariable UUID id,
            @RequestParam EtapaFunil etapa,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(clienteService.moverEtapaFunil(id, etapa, autenticado));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable UUID id,
            @AuthenticationPrincipal Usuario autenticado) {
        clienteService.excluir(id, autenticado);
        return ResponseEntity.noContent().build();
    }
}

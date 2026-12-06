package br.projetos.allmotors_api.catalogo.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.catalogo.dto.CatalogoVeiculoRequest;
import br.projetos.allmotors_api.catalogo.dto.CatalogoVeiculoResposta;
import br.projetos.allmotors_api.catalogo.service.CatalogoVeiculoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/catalogo")
@RequiredArgsConstructor
public class CatalogoVeiculoController {

    private final CatalogoVeiculoService service;

    @GetMapping
    public ResponseEntity<List<CatalogoVeiculoResposta>> listar() {
        return ResponseEntity.ok(service.listar());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CatalogoVeiculoResposta> criar(@Valid @RequestBody CatalogoVeiculoRequest request) {
        CatalogoVeiculoResposta criado = service.criar(request);
        return ResponseEntity.created(URI.create("/api/v1/catalogo/" + criado.id())).body(criado);
    }
}

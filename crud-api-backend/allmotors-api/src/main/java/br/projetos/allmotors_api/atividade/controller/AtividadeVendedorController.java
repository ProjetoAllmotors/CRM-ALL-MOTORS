package br.projetos.allmotors_api.atividade.controller;

import java.time.Instant;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.dto.AtividadeVendedorResposta;
import br.projetos.allmotors_api.atividade.service.AtividadeVendedorService;
import br.projetos.allmotors_api.common.dto.PaginaResposta;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping({"/api/atividades", "/api/v1/atividades"})
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'GERENTE')")
public class AtividadeVendedorController {

    private final AtividadeVendedorService service;

    @GetMapping
    public PaginaResposta<AtividadeVendedorResposta> listar(
            @RequestParam(required = false) Long usuarioId,
            @RequestParam(required = false) TipoAtividade tipoEvento,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant dataFim,
            @PageableDefault(size = 20, sort = {"criadoEm", "id"},
                    direction = org.springframework.data.domain.Sort.Direction.DESC) Pageable pageable) {
        return service.listar(usuarioId, tipoEvento, dataInicio, dataFim, pageable);
    }
}

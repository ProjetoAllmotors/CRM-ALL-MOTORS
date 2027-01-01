package br.projetos.allmotors_api.configuracao.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.configuracao.dto.ConfiguracaoLojaRequest;
import br.projetos.allmotors_api.configuracao.dto.ConfiguracaoLojaResposta;
import br.projetos.allmotors_api.configuracao.service.ConfiguracaoLojaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/configuracao-loja")
@RequiredArgsConstructor
public class ConfiguracaoLojaController {

    private final ConfiguracaoLojaService service;

    @GetMapping
    public ConfiguracaoLojaResposta buscar() {
        return service.buscar();
    }

    @PutMapping
    public ConfiguracaoLojaResposta atualizar(@Valid @RequestBody ConfiguracaoLojaRequest request) {
        return service.atualizar(request);
    }
}

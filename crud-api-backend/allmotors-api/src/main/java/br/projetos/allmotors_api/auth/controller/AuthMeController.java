package br.projetos.allmotors_api.auth.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.permissao.dto.AuthMeResposta;
import br.projetos.allmotors_api.permissao.service.PerfilPermissaoService;
import br.projetos.allmotors_api.usuario.model.Usuario;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping({"/api/auth", "/api/v1/auth"})
@RequiredArgsConstructor
public class AuthMeController {

    private final PerfilPermissaoService service;

    @GetMapping("/me")
    public AuthMeResposta me(@AuthenticationPrincipal Usuario usuario) {
        return AuthMeResposta.from(usuario, service.buscar(usuario.getPerfil()));
    }
}

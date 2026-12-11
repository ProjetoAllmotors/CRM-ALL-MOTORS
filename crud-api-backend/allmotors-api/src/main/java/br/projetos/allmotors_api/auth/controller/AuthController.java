package br.projetos.allmotors_api.auth.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import br.projetos.allmotors_api.auth.dto.LoginRequest;
import br.projetos.allmotors_api.auth.dto.LoginResponse;
import br.projetos.allmotors_api.auth.service.LoginRateLimiter;
import br.projetos.allmotors_api.config.JwtService;
import br.projetos.allmotors_api.usuario.dto.UsuarioResposta;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginRateLimiter rateLimiter;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {
        String email = request.email().trim().toLowerCase(java.util.Locale.ROOT);
        String ip = obterIpCliente(httpRequest);
        String chaveEmail = "email:" + email;
        String chaveComposta = "login:" + ip + ":" + email;
        rateLimiter.verificarBloqueio(chaveEmail, chaveComposta);

        var usuario = usuarioRepository.findByEmailIgnoreCase(email)
                .filter(candidato -> candidato.isAtivo()
                        && passwordEncoder.matches(request.senha(), candidato.getSenhaHash()));
        if (usuario.isEmpty()) {
            rateLimiter.registrarFalha(chaveEmail, chaveComposta);
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Credenciais inválidas ou usuário inativo");
        }

        rateLimiter.limpar(chaveEmail, chaveComposta);

        String token = jwtService.gerarToken(usuario.get());
        return ResponseEntity.ok(new LoginResponse(token, "Bearer", UsuarioResposta.from(usuario.get())));
    }

    private String obterIpCliente(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}

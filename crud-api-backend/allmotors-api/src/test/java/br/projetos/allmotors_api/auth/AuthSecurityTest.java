package br.projetos.allmotors_api.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Date;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.web.server.ResponseStatusException;

import br.projetos.allmotors_api.auth.controller.AuthController;
import br.projetos.allmotors_api.auth.dto.LoginRequest;
import br.projetos.allmotors_api.auth.dto.LoginResponse;
import br.projetos.allmotors_api.auth.service.LoginRateLimiter;
import br.projetos.allmotors_api.config.JwtAuthenticationFilter;
import br.projetos.allmotors_api.config.JwtService;
import br.projetos.allmotors_api.common.exception.LoginBloqueadoException;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

class AuthSecurityTest {

    private static final String SECRET = "allmotors-test-secret-with-at-least-32-characters";

    @Test
    void tokenAssinadoContemIdentidadeEPerfilERejeitaAlteracao() {
        JwtService jwtService = new JwtService(SECRET, 7_200_000);
        Usuario usuario = usuario();

        String token = jwtService.gerarToken(usuario);
        Claims claims = Jwts.parser()
                .verifyWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .build()
                .parseSignedClaims(token)
                .getPayload();

        assertTrue(jwtService.tokenValido(token));
        assertEquals(usuario.getEmail(), claims.getSubject());
        assertEquals("42", claims.get("id"));
        assertEquals("ADMIN", claims.get("perfil"));
        String[] parts = token.split("\\.");
        char replacement = parts[2].charAt(0) == 'a' ? 'b' : 'a';
        assertFalse(jwtService.tokenValido(parts[0] + "." + parts[1] + "." + replacement + parts[2].substring(1)));
        String expiredToken = Jwts.builder()
                .subject(usuario.getEmail())
                .issuedAt(new Date(0))
                .expiration(new Date(1))
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();
        assertFalse(jwtService.tokenValido(expiredToken));
    }

    @Test
    void loginAtivoRetornaTokenEUsuarioSemHashDaSenha() {
        UsuarioRepository repository = mock(UsuarioRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        JwtService jwtService = new JwtService(SECRET, 7_200_000);
        Usuario usuario = usuario();
        when(repository.findByEmailIgnoreCase(usuario.getEmail())).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("senha-segura", usuario.getSenhaHash())).thenReturn(true);

        var response = new AuthController(repository, passwordEncoder, jwtService, new LoginRateLimiter())
                .login(new LoginRequest(usuario.getEmail(), "senha-segura"), new MockHttpServletRequest());

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Bearer", response.getBody().tipo());
        assertEquals(usuario.getEmail(), response.getBody().usuario().email());
        assertNotNull(response.getBody().token());
        assertFalse(Arrays.stream(LoginResponse.class.getRecordComponents())
                .anyMatch(component -> component.getName().equals("senhaHash")));
    }

    @Test
    void loginComSenhaInvalidaRetornaUnauthorized() {
        UsuarioRepository repository = mock(UsuarioRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        Usuario usuario = usuario();
        when(repository.findByEmailIgnoreCase(usuario.getEmail())).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("errada", usuario.getSenhaHash())).thenReturn(false);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> new AuthController(repository, passwordEncoder, new JwtService(SECRET, 7_200_000),
                        new LoginRateLimiter())
                .login(new LoginRequest(usuario.getEmail(), "errada"), new MockHttpServletRequest()));

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void bloqueiaNaSextaFalhaDeLogin() {
        UsuarioRepository repository = mock(UsuarioRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        Usuario usuario = usuario();
        when(repository.findByEmailIgnoreCase(usuario.getEmail())).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("errada", usuario.getSenhaHash())).thenReturn(false);
        AuthController controller = new AuthController(
        repository, passwordEncoder, new JwtService(SECRET, 7_200_000), new LoginRateLimiter());
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("192.0.2.10");

        for (int tentativa = 0; tentativa < 5; tentativa++) {
            assertThrows(ResponseStatusException.class,
            () -> controller.login(new LoginRequest(usuario.getEmail(), "errada"), request));
        }

        assertThrows(LoginBloqueadoException.class,
        () -> controller.login(new LoginRequest(usuario.getEmail(), "errada"), request));
    }

    @Test
    void loginBemSucedidoLimpaTentativasDoUsuario() {
        UsuarioRepository repository = mock(UsuarioRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        Usuario usuario = usuario();
        when(repository.findByEmailIgnoreCase(usuario.getEmail())).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("errada", usuario.getSenhaHash())).thenReturn(false);
        when(passwordEncoder.matches("senha-segura", usuario.getSenhaHash())).thenReturn(true);
        AuthController controller = new AuthController(
        repository, passwordEncoder, new JwtService(SECRET, 7_200_000), new LoginRateLimiter());
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("192.0.2.11");

        for (int tentativa = 0; tentativa < 4; tentativa++) {
            assertThrows(ResponseStatusException.class,
            () -> controller.login(new LoginRequest(usuario.getEmail(), "errada"), request));
        }

        assertEquals(HttpStatus.OK, controller.login(
        new LoginRequest(usuario.getEmail(), "senha-segura"), request).getStatusCode());
        for (int tentativa = 0; tentativa < 5; tentativa++) {
            assertThrows(ResponseStatusException.class,
            () -> controller.login(new LoginRequest(usuario.getEmail(), "errada"), request));
        }
        assertThrows(LoginBloqueadoException.class,
        () -> controller.login(new LoginRequest(usuario.getEmail(), "errada"), request));
    }

    @Test
    void loginNaoEmiteTokenParaUsuarioInativo() {
        UsuarioRepository repository = mock(UsuarioRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        Usuario usuario = usuario();
        usuario.setAtivo(false);
        when(repository.findByEmailIgnoreCase(usuario.getEmail())).thenReturn(Optional.of(usuario));

        assertThrows(ResponseStatusException.class,
                () -> new AuthController(repository, passwordEncoder, new JwtService(SECRET, 7_200_000),
                        new LoginRateLimiter())
                        .login(new LoginRequest(usuario.getEmail(), "senha-segura"), new MockHttpServletRequest()));
    }

    @Test
    void filtroCarregaPerfilDoBancoParaOContextoDeSeguranca() throws Exception {
        UsuarioRepository repository = mock(UsuarioRepository.class);
        JwtService jwtService = new JwtService(SECRET, 7_200_000);
        Usuario usuario = usuario();
        when(repository.findByEmailIgnoreCase(usuario.getEmail())).thenReturn(Optional.of(usuario));
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + jwtService.gerarToken(usuario));
        MockHttpServletResponse response = new MockHttpServletResponse();

        SecurityContextHolder.clearContext();
        try {
            new JwtAuthenticationFilter(jwtService, repository)
                    .doFilter(request, response, new MockFilterChain());

            var authentication = SecurityContextHolder.getContext().getAuthentication();
            assertNotNull(authentication);
            assertEquals("ROLE_ADMIN", authentication.getAuthorities().iterator().next().getAuthority());
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    @Test
    void filtroRejeitaBearerInvalidoAntesDeChamarOController() throws Exception {
        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(
                new JwtService(SECRET, 7_200_000), mock(UsuarioRepository.class));
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer invalid");
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertEquals(401, response.getStatus());
        assertNull(chain.getRequest());
    }

    private Usuario usuario() {
        Usuario usuario = new Usuario();
        usuario.setId(42L);
        usuario.setNome("Usuário de teste");
        usuario.setEmail("admin@allmotors.test");
        usuario.setSenhaHash("hash-da-senha");
        usuario.setPerfil(Perfil.ADMIN);
        usuario.setAtivo(true);
        return usuario;
    }
}

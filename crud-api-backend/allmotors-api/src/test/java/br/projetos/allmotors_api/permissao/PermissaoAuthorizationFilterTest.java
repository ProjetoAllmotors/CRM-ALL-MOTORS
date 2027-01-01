package br.projetos.allmotors_api.permissao;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.permissao.service.PerfilPermissaoService;
import br.projetos.allmotors_api.usuario.model.Usuario;

class PermissaoAuthorizationFilterTest {

    private final PerfilPermissaoService service = mock(PerfilPermissaoService.class);
    private final PermissaoAuthorizationFilter filter = new PermissaoAuthorizationFilter(service);

    @AfterEach
    void limparContexto() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void perfilPendenteRecebe403NasRotasDeNegocio() throws Exception {
        autenticar(Perfil.PENDENTE);
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/usuarios");
        request.setServletPath("/api/v1/usuarios");
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertEquals(403, response.getStatus());
        assertNull(chain.getRequest());
        verifyNoInteractions(service);
    }

    @Test
    void perfilPendentePodeConsultarSomenteSuaSessao() throws Exception {
        autenticar(Perfil.PENDENTE);
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/auth/me");
        request.setServletPath("/api/v1/auth/me");
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertNotNull(chain.getRequest());
        assertEquals(200, response.getStatus());
        verifyNoInteractions(service);
    }

    @Test
    void exigeNivelDeEdicaoParaOperacoesDeEscrita() throws Exception {
        autenticar(Perfil.CONSULTOR);
        when(service.nivel(Perfil.CONSULTOR, ModuloPermissao.PEDIDOS)).thenReturn(1);
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/v1/pedidos/fechar");
        request.setServletPath("/api/v1/pedidos/fechar");
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertEquals(403, response.getStatus());
        assertNull(chain.getRequest());
        verify(service).nivel(Perfil.CONSULTOR, ModuloPermissao.PEDIDOS);
    }

    @Test
    void gerenteComPermissaoDeGestaoPodeConsultarAtividades() throws Exception {
        autenticar(Perfil.GERENTE);
        when(service.nivel(Perfil.GERENTE, ModuloPermissao.TAREFAS)).thenReturn(3);
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/atividades");
        request.setServletPath("/api/v1/atividades");
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertNotNull(chain.getRequest());
        assertEquals(200, response.getStatus());
        verify(service).nivel(Perfil.GERENTE, ModuloPermissao.TAREFAS);
    }

    private void autenticar(Perfil perfil) {
        Usuario usuario = new Usuario();
        usuario.setId(7L);
        usuario.setPerfil(perfil);
        SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated(usuario, null, List.of()));
    }
}

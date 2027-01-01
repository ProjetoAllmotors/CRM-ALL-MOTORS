package br.projetos.allmotors_api.permissao;

import java.io.IOException;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.permissao.service.PerfilPermissaoService;
import br.projetos.allmotors_api.usuario.model.Usuario;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class PermissaoAuthorizationFilter extends OncePerRequestFilter {

    private final PerfilPermissaoService service;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String path = request.getServletPath();
        String method = request.getMethod();
        if ("OPTIONS".equals(method) || isAuthenticationEndpoint(path) || "/actuator/health".equals(path)) {
            filterChain.doFilter(request, response);
            return;
        }
        if (!path.startsWith("/api/")) {
            filterChain.doFilter(request, response);
            return;
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof Usuario usuario)) {
            filterChain.doFilter(request, response);
            return;
        }

        if (usuario.getPerfil() == Perfil.PENDENTE) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Acesso pendente de aprovação");
            return;
        }

        ModuloPermissao modulo = moduloPara(path, method);
        if (modulo == null) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Módulo sem permissão configurada");
            return;
        }
        if (modulo == ModuloPermissao.ADMIN && usuario.getPerfil() != Perfil.ADMIN) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Acesso exclusivo ao perfil ADMIN");
            return;
        }

        int nivelRequerido = "GET".equals(method) || "HEAD".equals(method) ? 1 : 2;
        if (service.nivel(usuario.getPerfil(), modulo) < nivelRequerido) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Perfil sem permissão para esta operação");
            return;
        }

        usuario.setSomenteProprios(service.somenteProprios(usuario.getPerfil()));
        filterChain.doFilter(request, response);
    }

    private boolean isAuthenticationEndpoint(String path) {
        return "/api/v1/auth/login".equals(path)
                || "/api/v1/auth/me".equals(path)
                || "/api/auth/me".equals(path);
    }

    private ModuloPermissao moduloPara(String path, String method) {
        if ("/api/v1/usuarios".equals(path) && "GET".equals(method)) {
            return ModuloPermissao.TAREFAS;
        }
        if (corresponde(path, "/api/atividades")
                || corresponde(path, "/api/v1/atividades")) {
            return ModuloPermissao.TAREFAS;
        }
        if (corresponde(path, "/api/usuarios")
                || corresponde(path, "/api/v1/usuarios")
                || corresponde(path, "/api/v1/configuracao-loja")
                || corresponde(path, "/api/v1/permissoes")) {
            return ModuloPermissao.ADMIN;
        }
        if (corresponde(path, "/api/v1/clientes")) return ModuloPermissao.CONTATOS;
        if (corresponde(path, "/api/v1/catalogo")) return ModuloPermissao.ESTOQUE;
        if (corresponde(path, "/api/v1/test-rides")) return ModuloPermissao.TESTDRIVE;
        if (corresponde(path, "/api/v1/propostas")) return ModuloPermissao.COMERCIAL;
        if (corresponde(path, "/api/v1/pedidos")) return ModuloPermissao.PEDIDOS;
        if (corresponde(path, "/api/v1/followups")) return ModuloPermissao.TAREFAS;
        if (corresponde(path, "/api/v1/dashboard")) return ModuloPermissao.INDICADORES;
        if (corresponde(path, "/api/v1/encerramentos")) return ModuloPermissao.COMERCIAL;
        return null;
    }

    private boolean corresponde(String path, String base) {
        return path.equals(base) || path.startsWith(base + "/");
    }
}

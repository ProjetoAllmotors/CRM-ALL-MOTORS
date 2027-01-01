package br.projetos.allmotors_api.usuario.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import br.projetos.allmotors_api.common.exception.RegraNegocioException;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;

class UsuarioServiceTest {

    private final UsuarioRepository repository = mock(UsuarioRepository.class);
    private final PasswordEncoder encoder = mock(PasswordEncoder.class);
    private final UsuarioService service = new UsuarioService(repository, encoder);

    private Usuario admin(Long id) {
        Usuario u = new Usuario();
        u.setId(id);
        u.setPerfil(Perfil.ADMIN);
        u.setAtivo(true);
        return u;
    }

    @Test
    void naoPermiteInativarPropriaConta() {
        when(repository.findById(1L)).thenReturn(Optional.of(admin(1L)));

        assertThrows(RegraNegocioException.class,
                () -> service.alterarStatus(1L, false, 1L));
    }

    @Test
    void naoPermiteInativarUltimoAdminAtivo() {
        when(repository.findById(2L)).thenReturn(Optional.of(admin(2L)));
        when(repository.countByPerfilAndAtivoTrue(Perfil.ADMIN)).thenReturn(1L);

        assertThrows(RegraNegocioException.class,
                () -> service.alterarStatus(2L, false, 99L));
    }

    @Test
    void naoPermiteRebaixarUltimoAdminAtivo() {
        when(repository.findById(2L)).thenReturn(Optional.of(admin(2L)));
        when(repository.countByPerfilAndAtivoTrue(Perfil.ADMIN)).thenReturn(1L);

        var req = new br.projetos.allmotors_api.usuario.dto.UsuarioAtualizacaoRequest(
                "Admin", "admin@allmotors.com.br", Perfil.CONSULTOR, null);

        assertNotNull(assertThrows(RegraNegocioException.class,
            () -> service.atualizar(2L, req, 99L)));
    }
}

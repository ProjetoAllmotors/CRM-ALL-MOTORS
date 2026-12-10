package br.projetos.allmotors_api.config;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;

class AdminInicialConfigTest {

    private UsuarioRepository repository;
    private PasswordEncoder encoder;
    private AdminInicialConfig config;

    @BeforeEach
    void setUp() {
        repository = mock(UsuarioRepository.class);
        encoder = mock(PasswordEncoder.class);
        config = new AdminInicialConfig(repository, encoder);
        ReflectionTestUtils.setField(config, "email", "admin@allmotors.com.br");
        ReflectionTestUtils.setField(config, "senha", "nova-senha");
        ReflectionTestUtils.setField(config, "resetAdmin", false);
        when(encoder.encode("nova-senha")).thenReturn("hash-novo");
    }

    @Test
    void naoAlteraAdminExistenteSemFlagDeReset() {
        when(repository.countByPerfilAndAtivoTrue(Perfil.ADMIN)).thenReturn(1L);

        config.run();

        verify(repository, never()).findByEmailIgnoreCase(org.mockito.ArgumentMatchers.anyString());
        verify(repository, never()).save(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void criaAdminQuandoNaoExisteAdminAtivo() {
        when(repository.countByPerfilAndAtivoTrue(Perfil.ADMIN)).thenReturn(0L);
        when(repository.findByEmailIgnoreCase("admin@allmotors.com.br")).thenReturn(Optional.empty());

        config.run();

        var captor = org.mockito.ArgumentCaptor.forClass(Usuario.class);
        verify(repository).save(captor.capture());
        Usuario criado = captor.getValue();
        org.junit.jupiter.api.Assertions.assertEquals("Administrador", criado.getNome());
        org.junit.jupiter.api.Assertions.assertEquals("admin@allmotors.com.br", criado.getEmail());
        org.junit.jupiter.api.Assertions.assertEquals("hash-novo", criado.getSenhaHash());
        org.junit.jupiter.api.Assertions.assertEquals(Perfil.ADMIN, criado.getPerfil());
        org.junit.jupiter.api.Assertions.assertTrue(criado.isAtivo());
    }

    @Test
    void resetaSenhaSomenteComFlagExplicita() {
        ReflectionTestUtils.setField(config, "resetAdmin", true);
        Usuario admin = new Usuario();
        admin.setEmail("admin@allmotors.com.br");
        admin.setPerfil(Perfil.ADMIN);
        admin.setAtivo(true);
        when(repository.countByPerfilAndAtivoTrue(Perfil.ADMIN)).thenReturn(1L);
        when(repository.findByEmailIgnoreCase("admin@allmotors.com.br")).thenReturn(Optional.of(admin));

        config.run();

        verify(repository).save(admin);
        org.junit.jupiter.api.Assertions.assertEquals("hash-novo", admin.getSenhaHash());
    }

    @Test
    void naoPromoveFuncionarioParaAdmin() {
        ReflectionTestUtils.setField(config, "resetAdmin", true);
        Usuario funcionario = new Usuario();
        funcionario.setEmail("admin@allmotors.com.br");
        funcionario.setPerfil(Perfil.FUNCIONARIO);
        funcionario.setAtivo(true);
        when(repository.countByPerfilAndAtivoTrue(Perfil.ADMIN)).thenReturn(1L);
        when(repository.findByEmailIgnoreCase("admin@allmotors.com.br")).thenReturn(Optional.of(funcionario));

        config.run();

        verify(repository, never()).save(org.mockito.ArgumentMatchers.any());
    }
}

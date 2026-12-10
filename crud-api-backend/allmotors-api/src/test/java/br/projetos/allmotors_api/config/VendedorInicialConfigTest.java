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

class VendedorInicialConfigTest {

    private UsuarioRepository repository;
    private PasswordEncoder encoder;
    private VendedorInicialConfig config;

    @BeforeEach
    void setUp() {
        repository = mock(UsuarioRepository.class);
        encoder = mock(PasswordEncoder.class);
        config = new VendedorInicialConfig(repository, encoder);
        ReflectionTestUtils.setField(config, "email", "vendedor@allmotors.com.br");
        ReflectionTestUtils.setField(config, "senha", "senha-vendedor");
        ReflectionTestUtils.setField(config, "resetVendedor", false);
        when(encoder.encode("senha-vendedor")).thenReturn("hash-vendedor");
    }

    @Test
    void criaVendedorQuandoContaNaoExiste() {
        when(repository.findByEmailIgnoreCase("vendedor@allmotors.com.br")).thenReturn(Optional.empty());

        config.run();

        var captor = org.mockito.ArgumentCaptor.forClass(Usuario.class);
        verify(repository).save(captor.capture());
        Usuario criado = captor.getValue();
        org.junit.jupiter.api.Assertions.assertEquals("Rafael Mendes", criado.getNome());
        org.junit.jupiter.api.Assertions.assertEquals("vendedor@allmotors.com.br", criado.getEmail());
        org.junit.jupiter.api.Assertions.assertEquals("hash-vendedor", criado.getSenhaHash());
        org.junit.jupiter.api.Assertions.assertEquals(Perfil.FUNCIONARIO, criado.getPerfil());
        org.junit.jupiter.api.Assertions.assertTrue(criado.isAtivo());
    }

    @Test
    void naoAlteraVendedorExistenteSemReset() {
        Usuario vendedor = new Usuario();
        vendedor.setPerfil(Perfil.FUNCIONARIO);
        vendedor.setAtivo(true);
        when(repository.findByEmailIgnoreCase("vendedor@allmotors.com.br")).thenReturn(Optional.of(vendedor));

        config.run();

        verify(repository, never()).save(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void naoPromoveAdminParaVendedor() {
        Usuario admin = new Usuario();
        admin.setPerfil(Perfil.ADMIN);
        admin.setAtivo(true);
        when(repository.findByEmailIgnoreCase("vendedor@allmotors.com.br")).thenReturn(Optional.of(admin));

        config.run();

        verify(repository, never()).save(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void resetaVendedorSomenteComFlagExplicita() {
        ReflectionTestUtils.setField(config, "resetVendedor", true);
        Usuario vendedor = new Usuario();
        vendedor.setPerfil(Perfil.FUNCIONARIO);
        vendedor.setAtivo(true);
        when(repository.findByEmailIgnoreCase("vendedor@allmotors.com.br")).thenReturn(Optional.of(vendedor));

        config.run();

        verify(repository).save(vendedor);
        org.junit.jupiter.api.Assertions.assertEquals("hash-vendedor", vendedor.getSenhaHash());
    }
}

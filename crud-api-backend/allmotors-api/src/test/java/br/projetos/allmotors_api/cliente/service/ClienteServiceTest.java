package br.projetos.allmotors_api.cliente.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;

import br.projetos.allmotors_api.cliente.dto.ClienteRequest;
import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.ConflitoException;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;

class ClienteServiceTest {

    @Test
    void naoPermitePularEtapasDoFunil() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository);
        Usuario autenticado = usuario(10L, Perfil.ADMIN);
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(autenticado);
        cliente.setEtapaFunil(EtapaFunil.NOVO_LEAD);
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));

        assertThrows(ConflitoException.class,
                () -> service.moverEtapaFunil(cliente.getId(), EtapaFunil.TEST_RIDE, autenticado));

        verify(clienteRepository, never()).save(any());
        verifyNoInteractions(usuarioRepository);
    }

    @Test
    void naoPermiteAlterarFechamentoOuPosVendaManualmente() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository);
        Usuario autenticado = usuario(10L, Perfil.ADMIN);
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(autenticado);
        cliente.setEtapaFunil(EtapaFunil.PROPOSTA);
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));

        assertThrows(ConflitoException.class,
                () -> service.moverEtapaFunil(cliente.getId(), EtapaFunil.FECHAMENTO, autenticado));

        verify(clienteRepository, never()).save(any());
        verifyNoInteractions(usuarioRepository);
    }

    @Test
    void funcionarioListaSomenteClientesDaPropriaCarteira() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository);
        Usuario autenticado = usuario(10L, Perfil.FUNCIONARIO);
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setNome("Cliente da carteira");
        cliente.setVendedor(autenticado);
        when(clienteRepository.findAllByVendedor_Id(autenticado.getId())).thenReturn(List.of(cliente));

        var clientes = service.listar(autenticado);

        assertEquals(1, clientes.size());
        assertEquals(autenticado.getId(), clientes.get(0).vendedorId());
        verify(clienteRepository).findAllByVendedor_Id(autenticado.getId());
        verify(clienteRepository, never()).findAll();
    }

    @Test
    void funcionarioNaoPodeAlterarClienteDeOutraCarteira() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository);
        Usuario autenticado = usuario(10L, Perfil.FUNCIONARIO);
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(usuario(20L, Perfil.FUNCIONARIO));
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));

        assertThrows(RecursoNaoEncontradoException.class,
                () -> service.moverEtapaFunil(cliente.getId(), EtapaFunil.FECHAMENTO, autenticado));

        verify(clienteRepository, never()).save(any());
        verifyNoInteractions(usuarioRepository);
    }

    @Test
    void funcionarioNaoPodeAtribuirClienteAOutroVendedorPeloRequest() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository);
        Usuario autenticado = usuario(10L, Perfil.FUNCIONARIO);
        when(clienteRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(usuarioRepository.findById(autenticado.getId())).thenReturn(java.util.Optional.of(autenticado));

        var response = service.criar(new ClienteRequest(
                "Cliente teste",
                "81999990000",
                "CLIENTE@EXEMPLO.COM",
                null,
                null,
                null,
                "Recife",
                "SITE",
                null,
                999L), autenticado);

        assertEquals(autenticado.getId(), response.vendedorId());
        assertEquals("cliente@exemplo.com", response.email());
        assertEquals(EtapaFunil.NOVO_LEAD, response.etapaFunil());
        verify(usuarioRepository).findById(autenticado.getId());
        verify(usuarioRepository, never()).findById(999L);
    }

    @Test
    void funcionarioPodeExcluirClienteDaPropriaCarteira() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository);
        Usuario autenticado = usuario(10L, Perfil.FUNCIONARIO);
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(autenticado);
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));

        service.excluir(cliente.getId(), autenticado);

        verify(clienteRepository).delete(cliente);
    }

    @Test
    void funcionarioNaoPodeExcluirClienteDeOutraCarteira() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository);
        Usuario autenticado = usuario(10L, Perfil.FUNCIONARIO);
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(usuario(20L, Perfil.FUNCIONARIO));
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));

        assertThrows(RecursoNaoEncontradoException.class,
                () -> service.excluir(cliente.getId(), autenticado));

        verify(clienteRepository, never()).delete(any());
    }

    private Usuario usuario(Long id, Perfil perfil) {
        Usuario usuario = new Usuario();
        usuario.setId(id);
        usuario.setNome("Usuário");
        usuario.setPerfil(perfil);
        usuario.setAtivo(true);
        return usuario;
    }
}

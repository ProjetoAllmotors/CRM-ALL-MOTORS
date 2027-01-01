package br.projetos.allmotors_api.cliente.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.time.Instant;
import java.time.LocalDate;

import org.junit.jupiter.api.Test;

import br.projetos.allmotors_api.cliente.dto.ClienteRequest;
import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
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
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, mock(AtividadeEventPublisher.class));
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
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, mock(AtividadeEventPublisher.class));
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
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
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
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(usuario(20L, Perfil.CONSULTOR));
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
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
        when(clienteRepository.save(any())).thenAnswer(invocation -> {
            Cliente salvo = invocation.getArgument(0);
            salvo.setId(UUID.randomUUID());
            return salvo;
        });
        when(usuarioRepository.findById(autenticado.getId())).thenReturn(java.util.Optional.of(autenticado));

        var response = service.criar(new ClienteRequest(
                "Cliente teste",
                "81999990000",
                "CLIENTE@EXEMPLO.COM",
                "529.982.247-25",
                null,
                LocalDate.of(1990, 1, 1),
                "Recife",
                "SITE",
                null,
                999L,
                null,
                null,
                null,
                null), autenticado);

        assertEquals(autenticado.getId(), response.vendedorId());
        assertEquals("cliente@exemplo.com", response.email());
        assertEquals("52998224725", response.cpfCnpj());
        assertEquals(LocalDate.of(1990, 1, 1), response.dataNascimento());
        assertEquals(EtapaFunil.NOVO_LEAD, response.etapaFunil());
        verify(usuarioRepository).findById(autenticado.getId());
        verify(usuarioRepository, never()).findById(999L);
    }

    @Test
    void atualizarPreservaEtapaEVendedorEAtualizaNascimento() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
        UUID clienteId = UUID.randomUUID();
        Cliente cliente = new Cliente();
        cliente.setId(clienteId);
        cliente.setVendedor(autenticado);
        cliente.setEtapaFunil(EtapaFunil.TEST_RIDE);
        when(clienteRepository.findById(clienteId)).thenReturn(Optional.of(cliente));
        when(clienteRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var response = service.atualizar(clienteId, new ClienteRequest(
                "Cliente atualizado",
                "81999990000",
                "CLIENTE@EXEMPLO.COM",
                "529.982.247-25",
                null,
                LocalDate.of(1990, 1, 1),
                "Recife",
                "SITE",
                EtapaFunil.NOVO_LEAD,
                999L,
                null,
                null,
                null,
                null), autenticado);

        assertEquals("cliente@exemplo.com", response.email());
        assertEquals("52998224725", response.cpfCnpj());
        assertEquals(LocalDate.of(1990, 1, 1), response.dataNascimento());
        assertEquals(EtapaFunil.TEST_RIDE, response.etapaFunil());
        assertEquals(autenticado.getId(), response.vendedorId());
        verify(clienteRepository).existsByCpfCnpjAndIdNot("52998224725", clienteId);
        verifyNoInteractions(usuarioRepository);
    }

    @Test
    void carimbaAceiteWhatsappNaTransicaoParaAutorizado() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        AtividadeEventPublisher publisher = mock(AtividadeEventPublisher.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, publisher);
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
        Cliente cliente = cliente(autenticado);
        Instant inicio = Instant.now();
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));
        when(clienteRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var resposta = service.atualizar(cliente.getId(), request(true, true, false, "Consentimento"), autenticado);

        assertTrue(resposta.whatsappAutorizado());
        assertTrue(resposta.marketingAutorizado());
        assertTrue(!resposta.whatsappAutorizadoEm().isBefore(inicio));
        assertTrue(!resposta.whatsappAutorizadoEm().isAfter(Instant.now()));
        assertTrue(!resposta.marketingAutorizadoEm().isBefore(inicio));
        assertTrue(!resposta.marketingAutorizadoEm().isAfter(Instant.now()));
        assertEquals("CADASTRO_MANUAL", resposta.whatsappOrigemAceite());
        verify(publisher).publicar(
                eq(autenticado),
                eq(cliente.getId()),
                eq(TipoAtividade.CONSENTIMENTO_ALTERADO),
                eq("CLIENTE"),
                eq(cliente.getId().toString()),
                eq("Consentimentos de contato atualizados."),
                anyMap());
    }

    @Test
    void preservaTimestampQuandoWhatsappContinuaAutorizado() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        ClienteService service = new ClienteService(
                clienteRepository, mock(UsuarioRepository.class), mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
        Cliente cliente = cliente(autenticado);
        Instant aceiteOriginal = Instant.parse("2025-02-03T10:15:30Z");
        cliente.setWhatsappAutorizado(true);
        cliente.setWhatsappAutorizadoEm(aceiteOriginal);
        cliente.setWhatsappOrigemAceite("FORMULARIO");
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));
        when(clienteRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var resposta = service.atualizar(cliente.getId(), request(true, false, false, "Consentimento"), autenticado);

        assertEquals(aceiteOriginal, resposta.whatsappAutorizadoEm());
        assertEquals("FORMULARIO", resposta.whatsappOrigemAceite());
    }

    @Test
    void preservaTimestampDeAceiteAoRevogarWhatsapp() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        ClienteService service = new ClienteService(
                clienteRepository, mock(UsuarioRepository.class), mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
        Cliente cliente = cliente(autenticado);
        Instant aceiteOriginal = Instant.parse("2025-02-03T10:15:30Z");
        cliente.setWhatsappAutorizado(true);
        cliente.setWhatsappAutorizadoEm(aceiteOriginal);
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));
        when(clienteRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var resposta = service.atualizar(cliente.getId(), request(false, false, false, null), autenticado);

        assertFalse(resposta.whatsappAutorizado());
        assertEquals(aceiteOriginal, resposta.whatsappAutorizadoEm());
    }

    @Test
    void optOutDesativaMarketingECriaTimestampNoServidor() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        ClienteService service = new ClienteService(
                clienteRepository, mock(UsuarioRepository.class), mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
        Cliente cliente = cliente(autenticado);
        Instant aceiteMarketing = Instant.parse("2025-02-03T10:15:30Z");
        cliente.setMarketingAutorizado(true);
        cliente.setMarketingAutorizadoEm(aceiteMarketing);
        Instant inicio = Instant.now();
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));
        when(clienteRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var resposta = service.atualizar(
                cliente.getId(), request(false, true, true, "Consentimento"), autenticado);

        assertTrue(resposta.optOut());
        assertTrue(!resposta.marketingAutorizado());
        assertEquals(aceiteMarketing, resposta.marketingAutorizadoEm());
        assertTrue(!resposta.optOutEm().isBefore(inicio));
        assertTrue(!resposta.optOutEm().isAfter(Instant.now()));
    }

    private Cliente cliente(Usuario vendedor) {
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(vendedor);
        return cliente;
    }

    private ClienteRequest request(
            Boolean whatsappAutorizado,
            Boolean marketingAutorizado,
            Boolean optOut,
            String baseLegal) {
        return new ClienteRequest(
                "Cliente teste",
                "81999990000",
                "cliente@exemplo.com",
                "52998224725",
                null,
                LocalDate.of(1990, 1, 1),
                "Recife",
                "SITE",
                null,
                null,
                whatsappAutorizado,
                marketingAutorizado,
                optOut,
                baseLegal);
    }

    @Test
    void funcionarioPodeExcluirClienteDaPropriaCarteira() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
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
        ClienteService service = new ClienteService(clienteRepository, usuarioRepository, mock(AtividadeEventPublisher.class));
        Usuario autenticado = usuario(10L, Perfil.CONSULTOR);
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(usuario(20L, Perfil.CONSULTOR));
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
        usuario.setSomenteProprios(perfil == Perfil.CONSULTOR || perfil == Perfil.PENDENTE);
        usuario.setAtivo(true);
        return usuario;
    }
}

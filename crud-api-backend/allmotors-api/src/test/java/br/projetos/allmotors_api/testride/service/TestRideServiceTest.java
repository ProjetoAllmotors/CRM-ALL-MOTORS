package br.projetos.allmotors_api.testride.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;

import br.projetos.allmotors_api.catalogo.model.CatalogoVeiculo;
import br.projetos.allmotors_api.catalogo.repository.CatalogoVeiculoRepository;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.ConflitoException;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.testride.dto.TestRideRequest;
import br.projetos.allmotors_api.testride.model.TestRide;
import br.projetos.allmotors_api.testride.model.TestRideStatus;
import br.projetos.allmotors_api.testride.repository.TestRideRepository;
import br.projetos.allmotors_api.usuario.model.Usuario;

class TestRideServiceTest {

    @Test
    void agendaTestRideAtualizaEtapaDoCliente() {
        TestRideRepository testRideRepository = mock(TestRideRepository.class);
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        CatalogoVeiculoRepository veiculoRepository = mock(CatalogoVeiculoRepository.class);
        TestRideService service = new TestRideService(
                testRideRepository, clienteRepository, veiculoRepository,
                mock(AtividadeEventPublisher.class));
        Usuario vendedor = usuario();
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setNome("Cliente");
        cliente.setVendedor(vendedor);
        CatalogoVeiculo veiculo = veiculo();
        LocalDateTime data = LocalDateTime.of(2026, 12, 8, 14, 30);
        TestRideRequest request = new TestRideRequest(cliente.getId(), veiculo.getId(), data, "Primeiro passeio");

        when(testRideRepository.existsByVeiculo_IdAndStatusAndDataAgendadaBetween(
                veiculo.getId(), TestRideStatus.AGENDADO, data.minusMinutes(59), data.plusMinutes(59)))
                .thenReturn(false);
        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));
        when(veiculoRepository.findById(veiculo.getId())).thenReturn(Optional.of(veiculo));
        when(testRideRepository.save(any())).thenAnswer(invocation -> {
            TestRide salvo = invocation.getArgument(0);
            salvo.setId(UUID.randomUUID());
            return salvo;
        });

        var response = service.agendar(request, vendedor);

        assertEquals(EtapaFunil.TEST_RIDE, cliente.getEtapaFunil());
        assertEquals(vendedor.getId(), response.vendedorId());
        assertEquals(TestRideStatus.AGENDADO, response.status());
        assertEquals(data, response.dataAgendada());
    }

    @Test
    void rejeitaConflitoDeHorarioParaMesmoVeiculo() {
        TestRideRepository testRideRepository = mock(TestRideRepository.class);
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        CatalogoVeiculoRepository veiculoRepository = mock(CatalogoVeiculoRepository.class);
        TestRideService service = new TestRideService(
                testRideRepository, clienteRepository, veiculoRepository,
                mock(AtividadeEventPublisher.class));
        UUID veiculoId = UUID.randomUUID();
        LocalDateTime data = LocalDateTime.of(2026, 12, 8, 14, 30);
        when(testRideRepository.existsByVeiculo_IdAndStatusAndDataAgendadaBetween(
                veiculoId, TestRideStatus.AGENDADO, data.minusMinutes(59), data.plusMinutes(59)))
                .thenReturn(true);

        assertThrows(ConflitoException.class, () -> service.agendar(
                new TestRideRequest(UUID.randomUUID(), veiculoId, data, null), usuario()));

        verify(clienteRepository, org.mockito.Mockito.never()).findById(any());
    }

    private Usuario usuario() {
        Usuario usuario = new Usuario();
        usuario.setId(7L);
        usuario.setNome("Vendedor");
        usuario.setPerfil(Perfil.CONSULTOR);
        usuario.setSomenteProprios(true);
        usuario.setAtivo(true);
        return usuario;
    }

    private CatalogoVeiculo veiculo() {
        CatalogoVeiculo veiculo = new CatalogoVeiculo();
        veiculo.setId(UUID.randomUUID());
        veiculo.setModelo("AIMA K1");
        veiculo.setAtivo(true);
        return veiculo;
    }
}

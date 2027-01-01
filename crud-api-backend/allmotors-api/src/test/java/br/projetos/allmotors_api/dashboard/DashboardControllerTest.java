package br.projetos.allmotors_api.dashboard;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.dashboard.controller.DashboardController;
import br.projetos.allmotors_api.pedido.repository.PedidoRepository;
import br.projetos.allmotors_api.proposta.model.PropostaStatus;
import br.projetos.allmotors_api.proposta.repository.PropostaRepository;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.testride.model.TestRideStatus;
import br.projetos.allmotors_api.testride.repository.TestRideRepository;
import br.projetos.allmotors_api.usuario.model.Usuario;

class DashboardControllerTest {

    @Test
    void funcionarioRecebeSomenteMetricasDaPropriaCarteira() {
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        TestRideRepository testRideRepository = mock(TestRideRepository.class);
        PropostaRepository propostaRepository = mock(PropostaRepository.class);
        PedidoRepository pedidoRepository = mock(PedidoRepository.class);
        DashboardController controller = new DashboardController(
                clienteRepository, testRideRepository, propostaRepository, pedidoRepository);
        Usuario vendedor = new Usuario();
        vendedor.setId(12L);
        vendedor.setPerfil(Perfil.CONSULTOR);
        vendedor.setSomenteProprios(true);

        when(clienteRepository.countByVendedor_Id(12L)).thenReturn(3L);
        when(testRideRepository.countByVendedor_IdAndStatus(12L, TestRideStatus.AGENDADO)).thenReturn(2L);
        when(propostaRepository.countByVendedor_IdAndStatus(12L, PropostaStatus.EM_ANALISE)).thenReturn(1L);
        when(pedidoRepository.countByVendedor_Id(12L)).thenReturn(1L);
        when(pedidoRepository.somarFaturamentoPorVendedor(12L))
                .thenReturn(Optional.of(new BigDecimal("12500.00")));

        var resumo = controller.obterResumo(vendedor).getBody();

        assertEquals(3L, resumo.get("totalLeads"));
        assertEquals(2L, resumo.get("testRidesAgendados"));
        assertEquals(1L, resumo.get("propostasAbertas"));
        assertEquals(1L, resumo.get("vendasFechadas"));
        assertEquals(new BigDecimal("12500.00"), resumo.get("faturamentoTotal"));
        verify(clienteRepository, never()).count();
        verify(clienteRepository, never()).countByEtapaFunil(EtapaFunil.NOVO_LEAD);
        verify(testRideRepository, never()).countByStatus(TestRideStatus.AGENDADO);
        verify(propostaRepository, never()).countByStatus(PropostaStatus.EM_ANALISE);
        verify(pedidoRepository, never()).somarFaturamentoTotal();
    }
}

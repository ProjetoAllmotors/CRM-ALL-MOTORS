package br.projetos.allmotors_api.dashboard.controller;

import java.math.BigDecimal;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.pedido.repository.PedidoRepository;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.proposta.model.PropostaStatus;
import br.projetos.allmotors_api.proposta.repository.PropostaRepository;
import br.projetos.allmotors_api.testride.model.TestRideStatus;
import br.projetos.allmotors_api.testride.repository.TestRideRepository;
import br.projetos.allmotors_api.usuario.model.Usuario;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ClienteRepository clienteRepository;
    private final TestRideRepository testRideRepository;
    private final PropostaRepository propostaRepository;
    private final PedidoRepository pedidoRepository;

    @GetMapping("/resumo")
    public ResponseEntity<Map<String, Object>> obterResumo(
            @AuthenticationPrincipal Usuario autenticado) {
        boolean admin = autenticado.getPerfil() == Perfil.ADMIN;
        Long vendedorId = autenticado.getId();
        long totalLeads = admin ? clienteRepository.count() : clienteRepository.countByVendedor_Id(vendedorId);
        long testRidesAgendados = admin
                ? testRideRepository.countByStatus(TestRideStatus.AGENDADO)
                : testRideRepository.countByVendedor_IdAndStatus(vendedorId, TestRideStatus.AGENDADO);
        long propostasAbertas = admin
                ? propostaRepository.countByStatus(PropostaStatus.EM_ANALISE)
                : propostaRepository.countByVendedor_IdAndStatus(vendedorId, PropostaStatus.EM_ANALISE);
        long vendasFechadas = admin ? pedidoRepository.count() : pedidoRepository.countByVendedor_Id(vendedorId);
        BigDecimal faturamentoTotal = (admin
                ? pedidoRepository.somarFaturamentoTotal()
                : pedidoRepository.somarFaturamentoPorVendedor(vendedorId)).orElse(BigDecimal.ZERO);

        Map<EtapaFunil, Long> funil = Map.of(
                EtapaFunil.NOVO_LEAD, contarClientes(admin, vendedorId, EtapaFunil.NOVO_LEAD),
                EtapaFunil.QUALIFICACAO, contarClientes(admin, vendedorId, EtapaFunil.QUALIFICACAO),
                EtapaFunil.TEST_RIDE, contarClientes(admin, vendedorId, EtapaFunil.TEST_RIDE),
                EtapaFunil.PROPOSTA, contarClientes(admin, vendedorId, EtapaFunil.PROPOSTA),
                EtapaFunil.FECHAMENTO, contarClientes(admin, vendedorId, EtapaFunil.FECHAMENTO),
                EtapaFunil.POS_VENDA, contarClientes(admin, vendedorId, EtapaFunil.POS_VENDA));

        return ResponseEntity.ok(Map.of(
                "totalLeads", totalLeads,
                "testRidesAgendados", testRidesAgendados,
                "propostasAbertas", propostasAbertas,
                "vendasFechadas", vendasFechadas,
                "faturamentoTotal", faturamentoTotal,
                "funil", funil));
    }

    private long contarClientes(boolean admin, Long vendedorId, EtapaFunil etapa) {
        return admin
                ? clienteRepository.countByEtapaFunil(etapa)
                : clienteRepository.countByVendedor_IdAndEtapaFunil(vendedorId, etapa);
    }
}

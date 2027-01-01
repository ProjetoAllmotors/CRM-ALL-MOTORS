package br.projetos.allmotors_api.testride.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.catalogo.repository.CatalogoVeiculoRepository;
import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.ConflitoException;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.testride.dto.TestRideRequest;
import br.projetos.allmotors_api.testride.dto.TestRideResposta;
import br.projetos.allmotors_api.testride.model.TestRide;
import br.projetos.allmotors_api.testride.model.TestRideStatus;
import br.projetos.allmotors_api.testride.repository.TestRideRepository;
import br.projetos.allmotors_api.usuario.model.Usuario;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TestRideService {

    private static final long CONFLICT_WINDOW_MINUTES = 59;

    private final TestRideRepository testRideRepository;
    private final ClienteRepository clienteRepository;
    private final CatalogoVeiculoRepository veiculoRepository;
    private final AtividadeEventPublisher atividadeEventPublisher;

    @Transactional
    public TestRideResposta agendar(TestRideRequest request, Usuario autenticado) {
        LocalDateTime inicioJanela = request.dataAgendada().minusMinutes(CONFLICT_WINDOW_MINUTES);
        LocalDateTime fimJanela = request.dataAgendada().plusMinutes(CONFLICT_WINDOW_MINUTES);
        if (testRideRepository.existsByVeiculo_IdAndStatusAndDataAgendadaBetween(
                request.veiculoId(), TestRideStatus.AGENDADO, inicioJanela, fimJanela)) {
            throw new ConflitoException(
                    "Este veículo já possui um Test Ride agendado neste intervalo de 1 hora.");
        }

        Cliente cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
        if (autenticado.isSomenteProprios()
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }
        var veiculo = veiculoRepository.findById(request.veiculoId())
                .filter(candidato -> candidato.getAtivo())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Veículo não encontrado ou inativo."));

        cliente.setEtapaFunil(EtapaFunil.TEST_RIDE);
        TestRide testRide = new TestRide();
        testRide.setCliente(cliente);
        testRide.setVeiculo(veiculo);
        Usuario vendedor = !autenticado.isSomenteProprios() && cliente.getVendedor() != null
                ? cliente.getVendedor()
                : autenticado;
        testRide.setVendedor(vendedor);
        testRide.setDataAgendada(request.dataAgendada());
        testRide.setStatus(TestRideStatus.AGENDADO);
        testRide.setObservacoes(request.observacoes());
        TestRide salvo = testRideRepository.save(testRide);
        atividadeEventPublisher.publicar(
                autenticado, cliente.getId(), TipoAtividade.TEST_RIDE_AGENDADO,
                "TEST_RIDE", salvo.getId().toString(), "Test Ride agendado.",
                Map.of("status", salvo.getStatus().name()));
        return TestRideResposta.from(salvo);
    }

    @Transactional(readOnly = true)
    public List<TestRideResposta> listar(Usuario autenticado) {
        var testRides = autenticado.isSomenteProprios()
                ? testRideRepository.findAllByVendedor_IdOrderByDataAgendadaAsc(autenticado.getId())
                : testRideRepository.findAllByOrderByDataAgendadaAsc();
        return testRides.stream()
                .map(TestRideResposta::from)
                .toList();
    }

    @Transactional
    public TestRideResposta atualizarStatus(UUID id, TestRideStatus status, Usuario autenticado) {
        var testRide = testRideRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Test Ride não encontrado."));
        if (autenticado.isSomenteProprios()
                && (testRide.getVendedor() == null
                        || !testRide.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Test Ride não encontrado.");
        }
        TestRideStatus statusAnterior = testRide.getStatus();
        testRide.setStatus(status);
        testRideRepository.save(testRide);
        if (statusAnterior != status) {
            atividadeEventPublisher.publicar(
                    autenticado, testRide.getCliente().getId(), TipoAtividade.TEST_RIDE_ATUALIZADO,
                    "TEST_RIDE", testRide.getId().toString(), "Status do Test Ride atualizado.",
                    Map.of("de", statusAnterior.name(), "para", status.name()));
        }
        return TestRideResposta.from(testRide);
    }
}

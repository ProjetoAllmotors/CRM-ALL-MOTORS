package br.projetos.allmotors_api.followup.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.followup.dto.FollowupRequest;
import br.projetos.allmotors_api.followup.dto.FollowupResposta;
import br.projetos.allmotors_api.followup.model.Followup;
import br.projetos.allmotors_api.followup.repository.FollowupRepository;
import br.projetos.allmotors_api.usuario.model.Usuario;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FollowupService {

    private final FollowupRepository repository;
    private final ClienteRepository clienteRepository;
    private final AtividadeEventPublisher atividadeEventPublisher;

    @Transactional(readOnly = true)
    public List<FollowupResposta> listar(Usuario autenticado) {
        List<Followup> followups = autenticado.isSomenteProprios()
                ? repository.findAllByVendedor_IdOrderByAgendadoParaAsc(autenticado.getId())
                : repository.findAllByOrderByAgendadoParaAsc();
        return followups.stream().map(FollowupResposta::from).toList();
    }

    @Transactional
    public FollowupResposta criar(FollowupRequest request, Usuario autenticado) {
        var cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
        if (autenticado.isSomenteProprios()
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }

        Usuario vendedor = !autenticado.isSomenteProprios() && cliente.getVendedor() != null
                ? cliente.getVendedor()
                : autenticado;
        Followup followup = Followup.builder()
                .cliente(cliente)
                .vendedor(vendedor)
                .titulo(request.titulo())
                .canal(request.canal())
                .agendadoPara(request.agendadoPara())
                .concluido(false)
                .build();

        Followup salvo = repository.save(followup);
        atividadeEventPublisher.publicar(
                autenticado, cliente.getId(), TipoAtividade.FOLLOWUP_CRIADO,
                "FOLLOWUP", salvo.getId().toString(), "Follow-up criado.",
                Map.of("canal", salvo.getCanal()));
        return FollowupResposta.from(salvo);
    }

    @Transactional
    public FollowupResposta concluir(UUID followupId, Usuario autenticado) {
        Followup followup = repository.findById(followupId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Follow-up não encontrado."));
        if (autenticado.isSomenteProprios()
                && !followup.getVendedor().getId().equals(autenticado.getId())) {
            throw new RecursoNaoEncontradoException("Follow-up não encontrado.");
        }
        boolean concluidoAnteriormente = Boolean.TRUE.equals(followup.getConcluido());
        followup.setConcluido(true);
        Followup salvo = repository.save(followup);
        if (!concluidoAnteriormente) {
            atividadeEventPublisher.publicar(
                    autenticado, followup.getCliente().getId(), TipoAtividade.FOLLOWUP_CONCLUIDO,
                    "FOLLOWUP", followup.getId().toString(), "Follow-up concluído.",
                    Map.of("concluido", true));
        }
        return FollowupResposta.from(salvo);
    }
}

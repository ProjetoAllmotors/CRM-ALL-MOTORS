package br.projetos.allmotors_api.followup.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.followup.dto.FollowupRequest;
import br.projetos.allmotors_api.followup.dto.FollowupResposta;
import br.projetos.allmotors_api.followup.model.Followup;
import br.projetos.allmotors_api.followup.repository.FollowupRepository;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FollowupService {

    private final FollowupRepository repository;
    private final ClienteRepository clienteRepository;

    @Transactional(readOnly = true)
    public List<FollowupResposta> listar(Usuario autenticado) {
        List<Followup> followups = autenticado.getPerfil() == Perfil.ADMIN
                ? repository.findAllByOrderByAgendadoParaAsc()
                : repository.findAllByVendedor_IdOrderByAgendadoParaAsc(autenticado.getId());
        return followups.stream().map(FollowupResposta::from).toList();
    }

    @Transactional
    public FollowupResposta criar(FollowupRequest request, Usuario autenticado) {
        var cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
        if (autenticado.getPerfil() != Perfil.ADMIN
                && (cliente.getVendedor() == null
                        || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
            throw new RecursoNaoEncontradoException("Cliente não encontrado.");
        }

        Usuario vendedor = autenticado.getPerfil() == Perfil.ADMIN && cliente.getVendedor() != null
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

        return FollowupResposta.from(repository.save(followup));
    }

    @Transactional
    public FollowupResposta concluir(UUID followupId, Usuario autenticado) {
        Followup followup = repository.findById(followupId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Follow-up não encontrado."));
        if (autenticado.getPerfil() != Perfil.ADMIN
                && !followup.getVendedor().getId().equals(autenticado.getId())) {
            throw new RecursoNaoEncontradoException("Follow-up não encontrado.");
        }
        followup.setConcluido(true);
        return FollowupResposta.from(repository.save(followup));
    }
}

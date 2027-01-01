package br.projetos.allmotors_api.atividade.service;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.atividade.AtividadeRegistradaEvent;
import br.projetos.allmotors_api.atividade.model.AtividadeVendedor;
import br.projetos.allmotors_api.atividade.repository.AtividadeVendedorRepository;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AtividadeEventListener {

    private final AtividadeVendedorRepository atividadeRepository;
    private final UsuarioRepository usuarioRepository;

    @EventListener
    @Transactional(propagation = Propagation.MANDATORY)
    public void registrar(AtividadeRegistradaEvent event) {
        var usuario = usuarioRepository.getReferenceById(event.usuarioId());
        atividadeRepository.save(new AtividadeVendedor(
                usuario,
                event.clienteId(),
                event.tipoEvento(),
                event.entidadeOrigem(),
                event.entidadeId(),
                event.descricao(),
                event.metadataJson(),
                event.visivelTimeline()));
    }
}

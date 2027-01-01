package br.projetos.allmotors_api.atividade.service;

import java.util.Map;
import java.util.UUID;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

import br.projetos.allmotors_api.atividade.AtividadeRegistradaEvent;
import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.usuario.model.Usuario;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AtividadeEventPublisher {

    private final ApplicationEventPublisher publisher;

    public void publicar(
            Usuario usuario,
            UUID clienteId,
            TipoAtividade tipoEvento,
            String entidadeOrigem,
            String entidadeId,
            String descricao,
            Map<String, Object> metadataJson) {
        publisher.publishEvent(new AtividadeRegistradaEvent(
                usuario.getId(),
                clienteId,
                tipoEvento,
                entidadeOrigem,
                entidadeId,
                descricao,
                metadataJson,
                true));
    }
}

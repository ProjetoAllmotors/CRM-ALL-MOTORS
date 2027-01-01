package br.projetos.allmotors_api.atividade;

import java.util.Map;
import java.util.UUID;

public record AtividadeRegistradaEvent(
        Long usuarioId,
        UUID clienteId,
        TipoAtividade tipoEvento,
        String entidadeOrigem,
        String entidadeId,
        String descricao,
        Map<String, Object> metadataJson,
        boolean visivelTimeline) {
}

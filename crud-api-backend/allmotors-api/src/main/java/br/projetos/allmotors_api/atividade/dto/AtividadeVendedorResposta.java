package br.projetos.allmotors_api.atividade.dto;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import br.projetos.allmotors_api.atividade.TipoAtividade;

public record AtividadeVendedorResposta(
        Long id,
        Long usuarioId,
        String usuarioNome,
        UUID clienteId,
        String clienteNome,
        TipoAtividade tipoEvento,
        String entidadeOrigem,
        String entidadeId,
        String descricao,
        Map<String, Object> metadataJson,
        boolean visivelTimeline,
        Instant criadoEm) {
}

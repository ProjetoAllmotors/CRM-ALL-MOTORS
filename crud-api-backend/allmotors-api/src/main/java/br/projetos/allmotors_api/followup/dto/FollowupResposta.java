package br.projetos.allmotors_api.followup.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import br.projetos.allmotors_api.followup.model.Followup;

public record FollowupResposta(
        UUID id,
        UUID clienteId,
        String clienteNome,
        Long vendedorId,
        String vendedorNome,
        String titulo,
        String canal,
        LocalDateTime agendadoPara,
        boolean concluido,
        LocalDateTime criadoEm) {

    public static FollowupResposta from(Followup followup) {
        return new FollowupResposta(
                followup.getId(),
                followup.getCliente().getId(),
                followup.getCliente().getNome(),
                followup.getVendedor().getId(),
                followup.getVendedor().getNome(),
                followup.getTitulo(),
                followup.getCanal(),
                followup.getAgendadoPara(),
                Boolean.TRUE.equals(followup.getConcluido()),
                followup.getCriadoEm());
    }
}

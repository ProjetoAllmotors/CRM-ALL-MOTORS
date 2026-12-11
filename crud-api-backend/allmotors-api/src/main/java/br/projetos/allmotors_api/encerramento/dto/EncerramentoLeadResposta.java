package br.projetos.allmotors_api.encerramento.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.encerramento.model.EncerramentoLead;

public record EncerramentoLeadResposta(
        UUID id,
        UUID clienteId,
        String clienteNome,
        EtapaFunil etapaFunil,
        String motivo,
        String justificativa,
        Long vendedorId,
        String vendedorNome,
        LocalDateTime criadoEm) {
    public static EncerramentoLeadResposta from(EncerramentoLead encerramento) {
        return new EncerramentoLeadResposta(
                encerramento.getId(),
                encerramento.getCliente() == null ? null : encerramento.getCliente().getId(),
                encerramento.getClienteNome(),
                encerramento.getEtapaFunil(),
                encerramento.getMotivo(),
                encerramento.getJustificativa(),
                encerramento.getVendedor().getId(),
                encerramento.getVendedor().getNome(),
                encerramento.getCriadoEm());
    }
}

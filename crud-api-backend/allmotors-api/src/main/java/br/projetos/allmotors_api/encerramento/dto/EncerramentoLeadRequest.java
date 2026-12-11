package br.projetos.allmotors_api.encerramento.dto;

import java.util.UUID;

import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EncerramentoLeadRequest(
        UUID clienteId,
        @NotBlank @Size(max = 150) String clienteNome,
        EtapaFunil etapaFunil,
        @NotBlank @Size(max = 50) String motivo,
        @NotBlank @Size(min = 5, max = 500) String justificativa) {
}

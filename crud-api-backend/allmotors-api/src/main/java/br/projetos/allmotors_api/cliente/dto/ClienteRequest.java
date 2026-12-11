package br.projetos.allmotors_api.cliente.dto;

import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ClienteRequest(
        @NotBlank @Size(max = 150) String nome,
        @NotBlank @Size(max = 20) String telefone,
        @Email @Size(max = 150) String email,
        @Size(max = 20) String cpfCnpj,
        @Size(max = 100) String bancoPreferencia,
        LocalDate dataNascimento,
        @Size(max = 100) String cidade,
        @NotBlank @Size(max = 50) String origemLead,
        EtapaFunil etapaFunil,
        Long vendedorId) {
}

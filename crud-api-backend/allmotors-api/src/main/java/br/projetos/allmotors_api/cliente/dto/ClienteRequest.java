package br.projetos.allmotors_api.cliente.dto;

import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ClienteRequest(
        @NotBlank(message = "O nome é obrigatório.") @Size(max = 150) String nome,
        @NotBlank(message = "O telefone é obrigatório.") @Size(max = 20) String telefone,
        @NotBlank(message = "O e-mail é obrigatório.") @Email(message = "Informe um e-mail válido.") @Size(max = 150) String email,
        @NotBlank(message = "O CPF é obrigatório.") @Size(max = 20) String cpfCnpj,
        @Size(max = 100) String bancoPreferencia,
        @NotNull(message = "A data de nascimento é obrigatória.")
        @Past(message = "A data de nascimento deve estar no passado.")
        LocalDate dataNascimento,
        @Size(max = 100) String cidade,
        @NotBlank @Size(max = 50) String origemLead,
        EtapaFunil etapaFunil,
        Long vendedorId,
        Boolean whatsappAutorizado,
        Boolean marketingAutorizado,
        Boolean optOut,
        @Pattern(
                regexp = "Execução de pré-contrato \\(atendimento solicitado\\)|Consentimento|Legítimo interesse|Execução de contrato",
                message = "Selecione uma base legal válida.")
        @Size(max = 80) String baseLegal) {

    @AssertTrue(message = "A idade informada deve ser de no máximo 120 anos.")
    public boolean isIdadeRazoavel() {
        return dataNascimento == null || !dataNascimento.isBefore(LocalDate.now().minusYears(120));
    }

    @AssertTrue(message = "Informe a base legal quando houver autorização de contato.")
    public boolean isBaseLegalInformadaParaContato() {
        return (!Boolean.TRUE.equals(whatsappAutorizado) && !Boolean.TRUE.equals(marketingAutorizado))
                || (baseLegal != null && !baseLegal.isBlank());
    }
}

package br.projetos.allmotors_api.cliente.dto;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;

import jakarta.validation.Validation;
import jakarta.validation.Validator;

class ClienteRequestTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void exigeEmailDocumentoETelefone() {
        ClienteRequest request = new ClienteRequest(
                "Cliente", "", "", "", null, null, null, "SITE", null, null, null, null, null, null);

        Set<String> camposInvalidos = validator.validate(request).stream()
                .map(violacao -> violacao.getPropertyPath().toString())
                .collect(Collectors.toSet());

        assertTrue(camposInvalidos.contains("telefone"));
        assertTrue(camposInvalidos.contains("email"));
        assertTrue(camposInvalidos.contains("cpfCnpj"));
        assertTrue(camposInvalidos.contains("dataNascimento"));
    }

    @Test
    void rejeitaNascimentoFuturoOuIdadeAcimaDe120Anos() {
        ClienteRequest nascimentoFuturo = requestComNascimento(LocalDate.now().plusDays(1));
        ClienteRequest idadeAcimaDoLimite = requestComNascimento(LocalDate.now().minusYears(121));

        assertTrue(validator.validate(nascimentoFuturo).stream()
                .anyMatch(violacao -> violacao.getPropertyPath().toString().equals("dataNascimento")));
        assertTrue(validator.validate(idadeAcimaDoLimite).stream()
                .anyMatch(violacao -> violacao.getPropertyPath().toString().equals("idadeRazoavel")));
    }

    @Test
    void exigeBaseLegalQuandoHaConsentimento() {
        ClienteRequest request = new ClienteRequest(
                "Cliente", "81999990000", "cliente@exemplo.com", "52998224725",
                null, LocalDate.of(1990, 1, 1), null, "SITE", null, null,
                true, false, false, null);

        assertTrue(validator.validate(request).stream()
                .anyMatch(violacao -> violacao.getPropertyPath().toString().equals("baseLegalInformadaParaContato")));
    }

    @Test
    void requestNaoExpõeCamposDeTimestampDeConsentimento() {
        Set<String> nomesProibidos = Set.of(
                "whatsappAutorizadoEm", "marketingAutorizadoEm", "optOutEm");

        assertFalse(Arrays.stream(ClienteRequest.class.getRecordComponents())
                .anyMatch(componente -> nomesProibidos.contains(componente.getName())));
    }

    private ClienteRequest requestComNascimento(LocalDate nascimento) {
        return new ClienteRequest(
                "Cliente", "81999990000", "cliente@exemplo.com", "52998224725",
                null, nascimento, null, "SITE", null, null, null, null, null, null);
    }
}

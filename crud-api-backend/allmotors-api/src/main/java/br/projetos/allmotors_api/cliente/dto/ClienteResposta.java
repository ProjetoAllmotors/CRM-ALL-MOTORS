package br.projetos.allmotors_api.cliente.dto;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.Instant;
import java.util.UUID;

import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;

public record ClienteResposta(
        UUID id,
        String nome,
        String telefone,
        String email,
        String cpfCnpj,
        String bancoPreferencia,
        LocalDate dataNascimento,
        String cidade,
        String origemLead,
        EtapaFunil etapaFunil,
        boolean whatsappAutorizado,
        Instant whatsappAutorizadoEm,
        String whatsappOrigemAceite,
        String baseLegal,
        boolean marketingAutorizado,
        Instant marketingAutorizadoEm,
        boolean optOut,
        Instant optOutEm,
        Long vendedorId,
        String vendedorNome,
        LocalDateTime criadoEm,
        LocalDateTime atualizadoEm) {

    public static ClienteResposta from(Cliente cliente) {
        return new ClienteResposta(
                cliente.getId(),
                cliente.getNome(),
                cliente.getTelefone(),
                cliente.getEmail(),
                cliente.getCpfCnpj(),
                cliente.getBancoPreferencia(),
                cliente.getDataNascimento(),
                cliente.getCidade(),
                cliente.getOrigemLead(),
                cliente.getEtapaFunil(),
                cliente.isWhatsappAutorizado(),
                cliente.getWhatsappAutorizadoEm(),
                cliente.getWhatsappOrigemAceite(),
                cliente.getBaseLegal(),
                cliente.isMarketingAutorizado(),
                cliente.getMarketingAutorizadoEm(),
                cliente.isOptOut(),
                cliente.getOptOutEm(),
                cliente.getVendedor() == null ? null : cliente.getVendedor().getId(),
                cliente.getVendedor() == null ? null : cliente.getVendedor().getNome(),
                cliente.getCriadoEm(),
                cliente.getAtualizadoEm());
    }
}

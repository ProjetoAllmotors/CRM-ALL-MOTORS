package br.projetos.allmotors_api.configuracao.dto;

import br.projetos.allmotors_api.configuracao.model.ConfiguracaoLoja;

public record ConfiguracaoLojaResposta(
        int descontoAlcadaPct,
        int validadePropostaDias,
        int prazoReservaDias,
        int slaPrimeiraRespostaMin,
        int slaP1Horas,
        int slaP2Horas,
        int slaP3Horas
) {
    public static ConfiguracaoLojaResposta from(ConfiguracaoLoja configuracao) {
        return new ConfiguracaoLojaResposta(
                configuracao.getDescontoAlcadaPct(),
                configuracao.getValidadePropostaDias(),
                configuracao.getPrazoReservaDias(),
                configuracao.getSlaPrimeiraRespostaMin(),
                configuracao.getSlaP1Horas(),
                configuracao.getSlaP2Horas(),
                configuracao.getSlaP3Horas());
    }
}

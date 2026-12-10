package br.projetos.allmotors_api.catalogo.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import br.projetos.allmotors_api.catalogo.model.CatalogoVeiculo;

public record CatalogoVeiculoResposta(
        UUID id,
        String modelo,
        String categoria,
        String motor,
        String bateria,
        Integer autonomiaKm,
        Integer velocidadeMaxKmh,
        BigDecimal precoSugerido,
        Integer estoqueDisponivel,
        String observacoes,
        Boolean ativo,
        LocalDateTime criadoEm) {

    public static CatalogoVeiculoResposta from(CatalogoVeiculo veiculo) {
        return new CatalogoVeiculoResposta(
                veiculo.getId(),
                veiculo.getModelo(),
                veiculo.getCategoria(),
                veiculo.getMotor(),
                veiculo.getBateria(),
                veiculo.getAutonomiaKm(),
                veiculo.getVelocidadeMaxKmh(),
                veiculo.getPrecoSugerido(),
                veiculo.getEstoqueDisponivel(),
                veiculo.getObservacoes(),
                veiculo.getAtivo(),
                veiculo.getCriadoEm());
    }
}

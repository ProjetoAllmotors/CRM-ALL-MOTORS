package br.projetos.allmotors_api.catalogo.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "catalogo_veiculos")
@Getter
@Setter
@NoArgsConstructor
public class CatalogoVeiculo {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100)
    private String modelo;

    @Column(nullable = false, length = 50)
    private String categoria;

    @Column(length = 100)
    private String motor;

    @Column(length = 150)
    private String bateria;

    @Column(name = "autonomia_km", nullable = false)
    private Integer autonomiaKm;

    @Column(name = "velocidade_max_kmh", nullable = false)
    private Integer velocidadeMaxKmh;

    @Column(name = "preco_sugerido", nullable = false, precision = 12, scale = 2)
    private BigDecimal precoSugerido;

    @Column(name = "estoque_disponivel", nullable = false)
    private Integer estoqueDisponivel = 0;

    @Column(columnDefinition = "TEXT")
    private String observacoes;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}

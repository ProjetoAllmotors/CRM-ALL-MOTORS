package br.projetos.allmotors_api.pedido.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import br.projetos.allmotors_api.catalogo.model.CatalogoVeiculo;
import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.proposta.model.Proposta;
import br.projetos.allmotors_api.usuario.model.Usuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "pedidos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "numero_pedido", insertable = false, updatable = false)
    private Long numeroPedido;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proposta_id", nullable = false, unique = true)
    private Proposta proposta;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "veiculo_id", nullable = false)
    private CatalogoVeiculo veiculo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendedor_id", nullable = false)
    private Usuario vendedor;

    @Column(name = "valor_final", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorFinal;

    @Column(name = "forma_pagamento", nullable = false, length = 40)
    private String formaPagamento;

    @Column(name = "status_entrega", nullable = false, length = 30)
    @Builder.Default
    private String statusEntrega = "AGUARDANDO_FATURAMENTO";

    @Column(name = "data_faturamento", updatable = false)
    private LocalDateTime dataFaturamento;

    @Column(name = "data_entrega")
    private LocalDateTime dataEntrega;

    @PrePersist
    void prePersist() {
        dataFaturamento = LocalDateTime.now();
    }
}

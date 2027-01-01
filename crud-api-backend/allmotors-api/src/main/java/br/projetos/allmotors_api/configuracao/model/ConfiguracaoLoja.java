package br.projetos.allmotors_api.configuracao.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "configuracao_loja")
@Getter
@Setter
@NoArgsConstructor
public class ConfiguracaoLoja {

    @Id
    private Short id;

    @Column(name = "desconto_alcada_pct", nullable = false)
    private int descontoAlcadaPct;

    @Column(name = "validade_proposta_dias", nullable = false)
    private int validadePropostaDias;

    @Column(name = "prazo_reserva_dias", nullable = false)
    private int prazoReservaDias;

    @Column(name = "sla_primeira_resposta_min", nullable = false)
    private int slaPrimeiraRespostaMin;

    @Column(name = "sla_p1_horas", nullable = false)
    private int slaP1Horas;

    @Column(name = "sla_p2_horas", nullable = false)
    private int slaP2Horas;

    @Column(name = "sla_p3_horas", nullable = false)
    private int slaP3Horas;
}

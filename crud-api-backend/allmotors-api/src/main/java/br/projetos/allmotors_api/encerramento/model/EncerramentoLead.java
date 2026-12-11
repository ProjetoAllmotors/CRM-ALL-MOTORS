package br.projetos.allmotors_api.encerramento.model;

import java.time.LocalDateTime;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "encerramentos_lead")
@Getter
@Setter
@NoArgsConstructor
public class EncerramentoLead {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id")
    private Cliente cliente;

    @Column(name = "cliente_nome", nullable = false, length = 150)
    private String clienteNome;

    @Enumerated(EnumType.STRING)
    @Column(name = "etapa_funil", nullable = false, length = 40)
    private EtapaFunil etapaFunil;

    @Column(nullable = false, length = 50)
    private String motivo;

    @Column(nullable = false, length = 500)
    private String justificativa;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vendedor_id", nullable = false)
    private Usuario vendedor;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}

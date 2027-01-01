package br.projetos.allmotors_api.cliente.model;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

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
@Table(name = "clientes")
@Getter
@Setter
@NoArgsConstructor
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, length = 20)
    private String telefone;

    @Column(length = 150)
    private String email;

    @Column(name = "cpf_cnpj", length = 20)
    private String cpfCnpj;

    @Column(name = "banco_preferencia", length = 100)
    private String bancoPreferencia;

    @Column(name = "data_nascimento")
    private LocalDate dataNascimento;

    @Column(name = "whatsapp_autorizado", nullable = false)
    private boolean whatsappAutorizado;

    @Column(name = "whatsapp_autorizado_em")
    private Instant whatsappAutorizadoEm;

    @Column(name = "whatsapp_origem_aceite", length = 80)
    private String whatsappOrigemAceite;

    @Column(name = "base_legal", length = 80)
    private String baseLegal;

    @Column(name = "marketing_autorizado", nullable = false)
    private boolean marketingAutorizado;

    @Column(name = "marketing_autorizado_em")
    private Instant marketingAutorizadoEm;

    @Column(name = "opt_out", nullable = false)
    private boolean optOut;

    @Column(name = "opt_out_em")
    private Instant optOutEm;

    @Column(length = 100)
    private String cidade;

    @Column(name = "origem_lead", nullable = false, length = 50)
    private String origemLead;

    @Enumerated(EnumType.STRING)
    @Column(name = "etapa_funil", nullable = false, length = 40)
    private EtapaFunil etapaFunil = EtapaFunil.NOVO_LEAD;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendedor_id")
    private Usuario vendedor;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;
}

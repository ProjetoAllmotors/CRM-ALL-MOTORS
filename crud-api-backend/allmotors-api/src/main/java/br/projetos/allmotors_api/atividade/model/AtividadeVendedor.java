package br.projetos.allmotors_api.atividade.model;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import br.projetos.allmotors_api.atividade.TipoAtividade;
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

@Entity
@Table(name = "atividade_vendedor")
@Getter
public class AtividadeVendedor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false, updatable = false)
    private Usuario usuario;

    @Column(name = "cliente_id", updatable = false)
    private UUID clienteId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_evento", nullable = false, length = 60, updatable = false)
    private TipoAtividade tipoEvento;

    @Column(name = "entidade_origem", nullable = false, length = 40, updatable = false)
    private String entidadeOrigem;

    @Column(name = "entidade_id", nullable = false, length = 80, updatable = false)
    private String entidadeId;

    @Column(nullable = false, length = 255, updatable = false)
    private String descricao;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "metadata_json", updatable = false)
    private Map<String, Object> metadataJson;

    @Column(name = "visivel_timeline", nullable = false, updatable = false)
    private boolean visivelTimeline;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    protected AtividadeVendedor() {
    }

    public AtividadeVendedor(
            Usuario usuario,
            UUID clienteId,
            TipoAtividade tipoEvento,
            String entidadeOrigem,
            String entidadeId,
            String descricao,
            Map<String, Object> metadataJson,
            boolean visivelTimeline) {
        this.usuario = usuario;
        this.clienteId = clienteId;
        this.tipoEvento = tipoEvento;
        this.entidadeOrigem = entidadeOrigem;
        this.entidadeId = entidadeId;
        this.descricao = descricao;
        this.metadataJson = metadataJson == null ? null : Map.copyOf(metadataJson);
        this.visivelTimeline = visivelTimeline;
        this.criadoEm = Instant.now();
    }
}

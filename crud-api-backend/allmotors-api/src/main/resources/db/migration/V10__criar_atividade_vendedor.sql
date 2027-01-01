CREATE TABLE atividade_vendedor (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES usuario(id),
    cliente_id UUID REFERENCES clientes(id) ON DELETE SET NULL,
    tipo_evento VARCHAR(60) NOT NULL,
    entidade_origem VARCHAR(40) NOT NULL,
    entidade_id VARCHAR(80) NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    metadata_json JSONB,
    visivel_timeline BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_atividade_cliente_criado
    ON atividade_vendedor (cliente_id, criado_em DESC, id DESC)
    WHERE cliente_id IS NOT NULL;

CREATE INDEX idx_atividade_usuario_criado
    ON atividade_vendedor (usuario_id, criado_em DESC, id DESC);

CREATE INDEX idx_atividade_entidade
    ON atividade_vendedor (entidade_origem, entidade_id);

CREATE FUNCTION impedir_alteracao_atividade_vendedor()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'atividade_vendedor is append-only';
END;
$$;

CREATE TRIGGER trg_atividade_vendedor_append_only
    BEFORE UPDATE OR DELETE ON atividade_vendedor
    FOR EACH ROW EXECUTE FUNCTION impedir_alteracao_atividade_vendedor();

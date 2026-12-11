ALTER TABLE clientes
    ADD COLUMN IF NOT EXISTS data_nascimento DATE;

CREATE TABLE IF NOT EXISTS encerramentos_lead (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID REFERENCES clientes(id) ON DELETE SET NULL,
    cliente_nome VARCHAR(150) NOT NULL,
    etapa_funil VARCHAR(40) NOT NULL,
    motivo VARCHAR(50) NOT NULL,
    justificativa VARCHAR(500) NOT NULL,
    vendedor_id BIGINT NOT NULL REFERENCES usuario(id),
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_encerramentos_lead_criado_em
    ON encerramentos_lead(criado_em DESC);

ALTER TABLE catalogo_veiculos ADD COLUMN versao BIGINT NOT NULL DEFAULT 0;

CREATE TABLE pedidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero_pedido BIGSERIAL UNIQUE,
    proposta_id UUID NOT NULL UNIQUE REFERENCES propostas(id),
    cliente_id UUID NOT NULL REFERENCES clientes(id),
    veiculo_id UUID NOT NULL REFERENCES catalogo_veiculos(id),
    vendedor_id BIGINT NOT NULL REFERENCES usuario(id),
    valor_final NUMERIC(12, 2) NOT NULL,
    forma_pagamento VARCHAR(40) NOT NULL,
    status_entrega VARCHAR(30) NOT NULL DEFAULT 'AGUARDANDO_FATURAMENTO',
    data_faturamento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_entrega TIMESTAMP
);

CREATE TABLE followups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    vendedor_id BIGINT NOT NULL REFERENCES usuario(id),
    titulo VARCHAR(150) NOT NULL,
    canal VARCHAR(30) NOT NULL,
    agendado_para TIMESTAMP NOT NULL,
    concluido BOOLEAN NOT NULL DEFAULT FALSE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_pedidos_vendedor ON pedidos(vendedor_id);
CREATE INDEX idx_followups_vendedor_data ON followups(vendedor_id, agendado_para) WHERE concluido = FALSE;

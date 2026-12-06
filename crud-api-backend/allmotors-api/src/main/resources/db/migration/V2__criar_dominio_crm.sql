CREATE TABLE clientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(150) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(150),
    cpf_cnpj VARCHAR(20) UNIQUE,
    cidade VARCHAR(100),
    origem_lead VARCHAR(50) NOT NULL,
    etapa_funil VARCHAR(40) NOT NULL DEFAULT 'NOVO_LEAD',
    vendedor_id BIGINT REFERENCES usuario(id),
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE catalogo_veiculos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    modelo VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    autonomia_km INTEGER NOT NULL,
    velocidade_max_kmh INTEGER NOT NULL,
    preco_sugerido NUMERIC(12, 2) NOT NULL,
    estoque_disponivel INTEGER NOT NULL DEFAULT 0,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE test_rides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    veiculo_id UUID NOT NULL REFERENCES catalogo_veiculos(id),
    vendedor_id BIGINT REFERENCES usuario(id),
    data_agendada TIMESTAMP NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'AGENDADO',
    observacoes TEXT,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE propostas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    veiculo_id UUID NOT NULL REFERENCES catalogo_veiculos(id),
    vendedor_id BIGINT NOT NULL REFERENCES usuario(id),
    valor_entrada NUMERIC(12, 2) NOT NULL DEFAULT 0,
    parcelas INTEGER NOT NULL DEFAULT 1,
    valor_parcela NUMERIC(12, 2) NOT NULL,
    valor_total NUMERIC(12, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'EM_ANALISE',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_clientes_vendedor ON clientes(vendedor_id);
CREATE INDEX idx_clientes_etapa ON clientes(etapa_funil);
CREATE INDEX idx_test_rides_data ON test_rides(data_agendada);

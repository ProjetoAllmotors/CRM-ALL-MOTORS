ALTER TABLE clientes
    DROP CONSTRAINT IF EXISTS clientes_cpf_cnpj_key;

CREATE UNIQUE INDEX IF NOT EXISTS ux_clientes_cpf_cnpj_preenchido
    ON clientes (cpf_cnpj)
    WHERE cpf_cnpj IS NOT NULL;

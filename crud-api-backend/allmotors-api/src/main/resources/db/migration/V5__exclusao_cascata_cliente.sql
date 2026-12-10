ALTER TABLE pedidos
    DROP CONSTRAINT IF EXISTS pedidos_cliente_id_fkey,
    DROP CONSTRAINT IF EXISTS pedidos_proposta_id_fkey;

ALTER TABLE pedidos
    ADD CONSTRAINT pedidos_cliente_id_fkey
        FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
    ADD CONSTRAINT pedidos_proposta_id_fkey
        FOREIGN KEY (proposta_id) REFERENCES propostas(id) ON DELETE CASCADE;

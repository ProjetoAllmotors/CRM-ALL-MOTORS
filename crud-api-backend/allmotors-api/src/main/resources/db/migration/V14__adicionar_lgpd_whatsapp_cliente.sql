ALTER TABLE clientes
    ADD COLUMN whatsapp_autorizado BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN whatsapp_autorizado_em TIMESTAMPTZ,
    ADD COLUMN whatsapp_origem_aceite VARCHAR(80),
    ADD COLUMN base_legal VARCHAR(80),
    ADD COLUMN marketing_autorizado BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN marketing_autorizado_em TIMESTAMPTZ,
    ADD COLUMN opt_out BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN opt_out_em TIMESTAMPTZ;

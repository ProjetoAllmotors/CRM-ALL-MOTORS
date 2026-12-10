ALTER TABLE clientes
    ADD COLUMN IF NOT EXISTS banco_preferencia VARCHAR(100);

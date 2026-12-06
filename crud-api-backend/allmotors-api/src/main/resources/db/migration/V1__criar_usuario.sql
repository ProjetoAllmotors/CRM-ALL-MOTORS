CREATE TABLE usuario (
    id           BIGSERIAL PRIMARY KEY,
    nome         VARCHAR(120) NOT NULL,
    email        VARCHAR(160) NOT NULL,
    senha_hash   VARCHAR(100) NOT NULL,
    perfil       VARCHAR(20)  NOT NULL CHECK (perfil IN ('ADMIN', 'FUNCIONARIO')),
    telefone     VARCHAR(20),
    ativo        BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    alterado_em  TIMESTAMPTZ,
    criado_por   BIGINT REFERENCES usuario (id),
    alterado_por BIGINT REFERENCES usuario (id)
);

CREATE UNIQUE INDEX ux_usuario_email ON usuario (LOWER(email));

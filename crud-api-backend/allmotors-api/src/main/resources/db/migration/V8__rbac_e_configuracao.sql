ALTER TABLE usuario DROP CONSTRAINT IF EXISTS usuario_perfil_check;

UPDATE usuario
SET perfil = 'CONSULTOR'
WHERE perfil IN ('FUNCIONARIO', 'VENDEDOR');

ALTER TABLE usuario
    ALTER COLUMN perfil SET DEFAULT 'PENDENTE',
    ADD CONSTRAINT ck_usuario_perfil CHECK (
        perfil IN (
            'ADMIN',
            'GERENTE',
            'CONSULTOR',
            'TECNICO',
            'ADMINISTRATIVO',
            'MARKETING',
            'PENDENTE'
        )
    );

CREATE TABLE perfil_permissao (
    id BIGSERIAL PRIMARY KEY,
    perfil VARCHAR(20) NOT NULL CHECK (
        perfil IN (
            'ADMIN',
            'GERENTE',
            'CONSULTOR',
            'TECNICO',
            'ADMINISTRATIVO',
            'MARKETING',
            'PENDENTE'
        )
    ),
    modulo VARCHAR(30) NOT NULL CHECK (
        modulo IN (
            'MARKETING',
            'CONTATOS',
            'COMERCIAL',
            'TESTDRIVE',
            'PEDIDOS',
            'POSVENDA',
            'ESTOQUE',
            'TAREFAS',
            'INDICADORES',
            'ADMIN'
        )
    ),
    nivel SMALLINT NOT NULL CHECK (nivel BETWEEN 0 AND 3),
    somente_proprios BOOLEAN NOT NULL,
    CONSTRAINT uk_perfil_permissao UNIQUE (perfil, modulo)
);

WITH matriz (
    perfil,
    somente_proprios,
    marketing,
    contatos,
    comercial,
    testdrive,
    pedidos,
    posvenda,
    estoque,
    tarefas,
    indicadores,
    admin
) AS (
    VALUES
        ('ADMIN', false, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3),
        ('GERENTE', false, 3, 3, 3, 3, 3, 3, 3, 3, 3, 0),
        ('CONSULTOR', true, 1, 2, 2, 2, 1, 1, 1, 2, 1, 0),
        ('TECNICO', false, 0, 1, 0, 2, 2, 3, 2, 2, 1, 0),
        ('ADMINISTRATIVO', false, 0, 1, 1, 1, 3, 1, 3, 2, 1, 0),
        ('MARKETING', false, 3, 1, 1, 0, 0, 0, 1, 2, 2, 0),
        ('PENDENTE', true, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)
)
INSERT INTO perfil_permissao (perfil, modulo, nivel, somente_proprios)
SELECT matriz.perfil, permissao.modulo, permissao.nivel, matriz.somente_proprios
FROM matriz
CROSS JOIN LATERAL (
    VALUES
        ('MARKETING', matriz.marketing),
        ('CONTATOS', matriz.contatos),
        ('COMERCIAL', matriz.comercial),
        ('TESTDRIVE', matriz.testdrive),
        ('PEDIDOS', matriz.pedidos),
        ('POSVENDA', matriz.posvenda),
        ('ESTOQUE', matriz.estoque),
        ('TAREFAS', matriz.tarefas),
        ('INDICADORES', matriz.indicadores),
        ('ADMIN', matriz.admin)
) AS permissao(modulo, nivel);

CREATE TABLE configuracao_loja (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    desconto_alcada_pct INTEGER NOT NULL CHECK (desconto_alcada_pct BETWEEN 0 AND 100),
    validade_proposta_dias INTEGER NOT NULL CHECK (validade_proposta_dias > 0),
    prazo_reserva_dias INTEGER NOT NULL CHECK (prazo_reserva_dias > 0),
    sla_primeira_resposta_min INTEGER NOT NULL CHECK (sla_primeira_resposta_min > 0),
    sla_p1_horas INTEGER NOT NULL CHECK (sla_p1_horas > 0),
    sla_p2_horas INTEGER NOT NULL CHECK (sla_p2_horas > 0),
    sla_p3_horas INTEGER NOT NULL CHECK (sla_p3_horas > 0)
);

INSERT INTO configuracao_loja (
    id,
    desconto_alcada_pct,
    validade_proposta_dias,
    prazo_reserva_dias,
    sla_primeira_resposta_min,
    sla_p1_horas,
    sla_p2_horas,
    sla_p3_horas
) VALUES (1, 5, 7, 3, 10, 2, 8, 24);

ALTER TABLE catalogo_veiculos ADD COLUMN IF NOT EXISTS motor VARCHAR(100);
ALTER TABLE catalogo_veiculos ADD COLUMN IF NOT EXISTS bateria VARCHAR(150);
ALTER TABLE catalogo_veiculos ADD COLUMN IF NOT EXISTS observacoes TEXT;

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'K-Zero', 'Autopropelido', '350W', 'Chumbo 48V 12Ah', 40, 29,
       8990.00, 5, TRUE, 'Dispensa CNH e emplacamento (Resolução CONTRAN 996).'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'K-Zero');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'E390', 'Autopropelido', 'Bosch 400W', 'Lítio 48V 30Ah', 50, 32,
       12990.00, 5, TRUE, 'Dispensa CNH e emplacamento.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'E390');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'K1', 'Autopropelido', 'Bosch 500W', 'Lítio 48V 24Ah', 50, 32,
       14990.00, 5, TRUE, 'Dispensa CNH e emplacamento.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'K1');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'K1-May', 'Autopropelido', '600W', 'Grafeno 60V 22Ah', 70, 32,
       15990.00, 5, TRUE, 'Dispensa CNH e emplacamento.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'K1-May');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'ALL-B1Z', 'Autopropelido', 'Bosch Hub 800W', 'Lítio 48V 24Ah', 60, 32,
       16990.00, 5, TRUE, 'Lançamento (chegando ao Brasil). Dispensa CNH e emplacamento.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'ALL-B1Z');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'T1 (Entregas)', 'Autopropelido', '1000W', 'Lítio 60V 20Ah', 100, 32,
       24990.00, 5, TRUE, 'Modelo voltado para entregas e delivery. Dispensa CNH e emplacamento.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'T1 (Entregas)');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'TS5', 'Autopropelido', 'Bosch 1000W', 'Chumbo 72V 20Ah', 50, 32,
       18990.00, 5, TRUE, 'Atenção: exceção do grupo — não pode circular em ciclofaixas nem estacionar em bicicletários.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'TS5');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'ALL-Mike', 'Triciclo Elétrico', 'Bosch 650W', 'Sob consulta / padrão fábrica', 60, 32,
       17990.00, 5, TRUE, 'Transporta até 3 pessoas com carga útil de até 180 kg.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'ALL-Mike');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'ALL-TK', 'Triciclo Elétrico', '1000W', 'Sob consulta / padrão fábrica', 70, 32,
       21990.00, 5, TRUE, 'Triciclo utilitário de carga com capacidade útil de até 400 kg.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'ALL-TK');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'Tiger 5S', 'Moto Elétrica', 'Bosch 1200W', 'Chumbo 72V 20Ah', 50, 60,
       28990.00, 5, TRUE, 'Requer habilitação (ACC ou CNH A) e emplacamento.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'Tiger 5S');

INSERT INTO catalogo_veiculos (
    modelo, categoria, motor, bateria, autonomia_km, velocidade_max_kmh,
    preco_sugerido, estoque_disponivel, ativo, observacoes
)
SELECT 'Solo', 'Moto Elétrica', '2500W', 'Chumbo 72V 22Ah', 50, 60,
       34990.00, 5, TRUE, 'Equipada com botão turbo e marcha ré. Requer habilitação (ACC ou CNH A) e emplacamento.'
WHERE NOT EXISTS (SELECT 1 FROM catalogo_veiculos WHERE modelo = 'Solo');

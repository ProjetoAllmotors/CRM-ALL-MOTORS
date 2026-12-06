# Backup diário de produção

O script `backup.sh` faz um dump comprimido do serviço `postgres-allmotors` definido
em [docker-compose.prod.yml](../../docker-compose.prod.yml). Ele lê a configuração do arquivo
`.env` na raiz do projeto (ou do caminho indicado por `ENV_FILE`), grava arquivos em `/var/backups/allmotors` por
padrão e remove backups com mais de 14 dias.

Na VPS, copie [`.env.prod.example`](../../.env.prod.example) para `.env`, preencha os valores e proteja o arquivo:

```bash
cp .env.prod.example .env
chmod 600 .env
openssl rand -base64 48
```

Use a saída do OpenSSL em `JWT_SECRET` e defina também uma senha forte para `DB_PASS`.
Não versione o `.env`.

Torne o script executável e agende-o às 03:00:

```bash
chmod 700 infra/database/backup.sh
crontab -e
```

Adicione a linha abaixo, ajustando o caminho absoluto para o diretório do projeto na VPS:

```cron
0 3 * * * /bin/bash /caminho/CRM-ALL-MOTORS/infra/database/backup.sh >> /var/log/allmotors-backup.log 2>&1
```

O arquivo temporário só é publicado como backup após `pg_dump` e `gzip` concluírem
com sucesso. Os arquivos são criados com acesso restrito ao usuário do processo.
#!/usr/bin/env bash
set -Eeuo pipefail

umask 077

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
ENV_FILE="${ENV_FILE:-$PROJECT_ROOT/.env}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/allmotors}"
DATA="$(date -u +"%Y-%m-%d_%H-%M")"
ARQUIVO="$BACKUP_DIR/allmotors_crm_$DATA.sql.gz"

if [[ ! -r "$ENV_FILE" ]]; then
    printf 'Arquivo de ambiente não encontrado ou sem leitura: %s\n' "$ENV_FILE" >&2
    exit 1
fi

mkdir -p -- "$BACKUP_DIR"
chmod 700 -- "$BACKUP_DIR"
TEMP_FILE="$(mktemp "$BACKUP_DIR/.allmotors_crm_${DATA}.XXXXXX")"
trap 'rm -f -- "$TEMP_FILE"' EXIT

docker compose \
    --env-file "$ENV_FILE" \
    -f "$PROJECT_ROOT/docker-compose.prod.yml" \
    exec -T postgres-allmotors \
    sh -c 'pg_dump -U "$POSTGRES_USER" --dbname="$POSTGRES_DB"' \
    | gzip -c > "$TEMP_FILE"

chmod 600 -- "$TEMP_FILE"
mv -f -- "$TEMP_FILE" "$ARQUIVO"
trap - EXIT

find "$BACKUP_DIR" -type f -name 'allmotors_crm_*.sql.gz' -mtime +14 -delete

printf 'Backup concluído: %s\n' "$ARQUIVO"

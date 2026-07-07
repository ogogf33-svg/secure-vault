#!/bin/bash
set -e

# backup.sh — simple dump of postgres DB
TIMESTAMP=$(date +"%Y%m%d%H%M")
BACKUP_DIR="/backups"
mkdir -p "$BACKUP_DIR"

PGHOST=${POSTGRES_HOST:-db}
PGUSER=${POSTGRES_USER:-matrix}
PGPASSWORD=${POSTGRES_PASSWORD:-change_me}
PGDATABASE=${POSTGRES_DB:-matrix}

export PGPASSWORD="$PGPASSWORD"

pg_dump -h "$PGHOST" -U "$PGUSER" -F c -b -v -f "$BACKUP_DIR/matrix-db-$TIMESTAMP.dump" "$PGDATABASE"

echo "Backup written to $BACKUP_DIR/matrix-db-$TIMESTAMP.dump"

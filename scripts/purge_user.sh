#!/bin/bash
# purge_user.sh - removes user data (placeholder)
# WARNING: Run only after review. This script depends on your DB schema.

set -e
USER_ID="$1"
if [ -z "$USER_ID" ]; then
  echo "Usage: $0 <user_id>";
  exit 1
fi

echo "Purging data for user: $USER_ID"
# Example: delete from postgres tables (adjust to real schema)
psql "postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}/${POSTGRES_DB}" -c "DELETE FROM devices WHERE user_id = '${USER_ID}';"
psql "postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}/${POSTGRES_DB}" -c "DELETE FROM messages WHERE sender = '${USER_ID}' OR recipient = '${USER_ID}';"

# Remove attachments from storage (S3 or local path) - implement according to deployment
# echo "Deleting attachments from storage..."

# Note: Key backups stored client-side should be revoked if possible.

echo "Purge complete for $USER_ID"

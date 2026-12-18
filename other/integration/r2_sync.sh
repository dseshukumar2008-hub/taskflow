#!/bin/sh
set -e

DB_PATH="/app/database/taskflow.db"
SNAP_PATH="/tmp/taskflow_snap.db"
RESTORE_PATH="/tmp/taskflow_restore.db"

if [ -z "$R2_ENDPOINT" ] || [ -z "$R2_BUCKET" ] || [ -z "$R2_ACCESS_KEY_ID" ] || [ -z "$R2_SECRET_ACCESS_KEY" ]; then
  echo "R2 env vars not set; skipping R2 sync."
  exit 0
fi

export AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY"
export AWS_DEFAULT_REGION="auto"

case "$1" in
  restore)
    mkdir -p /app/database
    if aws s3 ls "s3://$R2_BUCKET/taskflow.db" --endpoint-url "$R2_ENDPOINT" >/dev/null 2>&1; then
      aws s3 cp "s3://$R2_BUCKET/taskflow.db" "$RESTORE_PATH" --endpoint-url "$R2_ENDPOINT"
      CHECK=$(sqlite3 "$RESTORE_PATH" "PRAGMA integrity_check;")
      if [ "$CHECK" != "ok" ]; then
        echo "ERROR: Restored database failed integrity check: $CHECK" >&2
        exit 1
      fi
      mv "$RESTORE_PATH" "$DB_PATH"
      echo "Restored database from R2 successfully."
    else
      echo "No existing snapshot in R2; starting fresh."
    fi
    ;;
  backup)
    rm -f "$SNAP_PATH"
    sqlite3 "$DB_PATH" ".backup '$SNAP_PATH'"
    if aws s3 ls "s3://$R2_BUCKET/taskflow.db" --endpoint-url "$R2_ENDPOINT" >/dev/null 2>&1; then
      aws s3 cp "s3://$R2_BUCKET/taskflow.db" "s3://$R2_BUCKET/taskflow_prev.db" --endpoint-url "$R2_ENDPOINT" >/dev/null 2>&1 || true
    fi
    aws s3 cp "$SNAP_PATH" "s3://$R2_BUCKET/taskflow.db" --endpoint-url "$R2_ENDPOINT"
    rm -f "$SNAP_PATH"
    ;;
  *)
    echo "Usage: $0 {restore|backup}" >&2
    exit 1
    ;;
esac

#!/usr/bin/env bash
set -euo pipefail

CONTAINER="${CONTAINER:-pekinggarden-sql}"
PORT="${PORT:-1433}"
DATABASE="PekingGardenSimple"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="$HERE/../.env"

sql() {
  docker exec "$CONTAINER" bash -c '/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -C -b -f 65001 "$@"' -- "$@"
}

if ! docker inspect "$CONTAINER" >/dev/null 2>&1; then
  echo "Container $CONTAINER does not exist. Create it first, with MSSQL_SA_PASSWORD set." >&2
  exit 1
fi

docker start "$CONTAINER" >/dev/null

exists="$(sql -h -1 -W -Q "SET NOCOUNT ON; SELECT CASE WHEN DB_ID('$DATABASE') IS NULL THEN 0 ELSE 1 END" | tr -d '[:space:]')"
if [ "$exists" = "1" ]; then
  echo "Database $DATABASE already exists. Nothing was changed."
else
  sql -Q "CREATE DATABASE [$DATABASE];"
  for file in 01-schema.sql 02-seed.sql; do
    docker cp -q "$HERE/$file" "$CONTAINER:/tmp/$file"
    sql -d "$DATABASE" -i "/tmp/$file"
  done
  echo "Database $DATABASE was created and filled."
fi

password="$(docker exec "$CONTAINER" printenv MSSQL_SA_PASSWORD)"
if [[ "$password" == *"'"* ]]; then
  echo "The sa password contains a single quote, which .env cannot hold this way. Write .env by hand." >&2
  exit 1
fi

umask 077
cat > "$ENV_FILE" <<ENV
DB_SERVER=localhost
DB_PORT=$PORT
DB_NAME=$DATABASE
DB_USER=sa
DB_PASSWORD='$password'
ENV
echo "Settings written to .env (only readable by you)."

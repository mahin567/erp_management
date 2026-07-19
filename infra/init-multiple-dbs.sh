#!/bin/bash
# Runs once, on first container startup, to create one database per
# AquaFlow microservice inside the single Postgres instance.
set -e

for DB in catalog_db inventory_db invoicing_db; do
  echo "Creating database: $DB"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "postgres" <<-EOSQL
    SELECT 'CREATE DATABASE $DB OWNER $POSTGRES_USER'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$DB')\gexec
EOSQL
done

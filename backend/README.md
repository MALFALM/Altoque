# Altoque Backend

API Express del MVP Altoque. En el monorepo corre con PostgreSQL mediante Docker Compose.

## Desarrollo local con Docker

Desde la raiz del monorepo:

```powershell
docker compose up --build
```

API: http://localhost:3000
Health: http://localhost:3000/health

## Variables

Ver `.env.example`.

## Base de datos

El esquema PostgreSQL vive en:

```text
../database/init/001_schema.sql
```

La copia en `database/altoque_db.sql` queda como referencia para inspeccion manual.

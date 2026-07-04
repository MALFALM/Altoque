# Altoque Monorepo

Monorepo del MVP Altoque: simulador de creditos vehiculares con frontend Vue, backend Express y PostgreSQL.

## Estructura

```text
altoque/
  backend/          API Express
  frontend/         App Vue/Vite
  database/init/    SQL inicial PostgreSQL
  docker-compose.yml
```

## Requisitos

- Docker Desktop
- Git

No necesitas instalar Node.js, npm ni PostgreSQL localmente si usas Docker.

## Levantar en local

Desde la raiz del monorepo:

```powershell
docker compose up --build
```

Servicios:

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- Health: http://localhost:3000/health
- PostgreSQL: localhost:5432

## Crear primer admin

En el frontend, abre `/login`, selecciona `Administrador`, escribe un correo y una contrasena de al menos 10 caracteres, y presiona `Crear primer admin`.

Tambien puedes hacerlo por API:

```powershell
curl -X POST http://localhost:3000/api/auth/bootstrap-admin `
  -H "Content-Type: application/json" `
  -d '{"username":"admin@altoque.com","password":"AdminAltoque123"}'
```

## Variables principales

Backend:

```env
DATABASE_URL=postgres://postgres:postgres@db:5432/altoque_db
JWT_SECRET=cambia_este_secret_largo_en_desarrollo
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

Frontend:

```env
VITE_API_URL=http://localhost:3000/api
```

## Reiniciar base de datos local

Esto borra los datos locales de PostgreSQL y vuelve a correr `database/init/001_schema.sql`:

```powershell
docker compose down -v
docker compose up --build
```

## Deploy en Render

Recomendado:

1. Crear PostgreSQL administrado en Render.
2. Crear Web Service para `backend/` usando Dockerfile.
3. Configurar variables de backend:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `CORS_ORIGIN=https://tu-frontend.onrender.com`
4. Crear Static Site para `frontend/`.
5. Configurar en frontend:
   - `VITE_API_URL=https://tu-backend.onrender.com/api`

## Desarrollo seguro

El MVP incluye controles basicos de seguridad en el backend:

- JWT obligatorio para rutas privadas.
- Autorizacion por roles para rutas administrativas.
- Hash de contrasenas con `bcrypt`.
- SQL parametrizado sobre PostgreSQL.
- CORS restringido por `CORS_ORIGIN`.
- Cabeceras HTTP seguras con `helmet`.
- Rate limit para `/api` y autenticacion.
- Validacion de `JWT_SECRET` en produccion.

Mas detalle en `SECURITY.md`.

## Tests y CI

Backend:

```powershell
cd backend
npm install
npm test
```

Frontend:

```powershell
cd frontend
npm install
npm run build
```

GitHub Actions ejecuta automaticamente tests del backend, build del frontend y auditoria de dependencias productivas en cada push o pull request.

## DAST ZAP baseline

El CI levanta el stack completo y ejecuta OWASP ZAP baseline contra:

- `http://localhost:5173` para frontend
- `http://localhost:3000` para backend

Los reportes quedan disponibles como artefacto `zap-baseline-reports` en GitHub Actions.
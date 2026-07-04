# Seguridad

Este MVP aplica controles basicos de desarrollo seguro para el backend y el flujo de entrega.

## Controles implementados

- Autenticacion con JWT y expiracion de tokens.
- Autorizacion por roles en rutas privadas (`admin`, `bank`, `client`).
- Passwords almacenadas con hash `bcrypt`.
- Consultas SQL parametrizadas mediante la capa de PostgreSQL.
- CORS restringido por `CORS_ORIGIN`.
- Cabeceras HTTP seguras con `helmet`.
- Rate limit general para `/api` y limite mas estricto para login/registro/bootstrap admin.
- Validacion de `JWT_SECRET` obligatoria; en produccion debe ser larga y no predecible.
- Tests automatizados de rutas privadas, permisos y simulacion financiera.
- CI con GitHub Actions para tests de backend, build de frontend y auditoria de dependencias productivas.

## Variables sensibles

No subir archivos `.env` al repositorio. Usar secretos del proveedor de deploy o de GitHub Actions.

Variables principales:

```env
DATABASE_URL=postgres://usuario:password@host:5432/altoque_db
JWT_SECRET=usa_un_valor_largo_aleatorio_de_al_menos_32_caracteres
CORS_ORIGIN=https://tu-frontend.com
TRUST_PROXY=true
```

## Comandos utiles

```powershell
# Backend
cd backend
npm install
npm test

# Frontend
cd frontend
npm install
npm run build
```

Con Docker:

```powershell
docker compose up --build
```

## DAST con OWASP ZAP

El pipeline de GitHub Actions incluye un job `DAST ZAP baseline` que:

- Levanta el stack con `docker compose up -d --build`.
- Espera a que respondan `http://localhost:3000/health` y `http://localhost:5173`.
- Ejecuta OWASP ZAP baseline contra frontend y backend.
- Publica reportes HTML, JSON y Markdown como artefactos del workflow.

La ejecucion usa `-I` y guarda logs/exit codes para que los hallazgos pasivos iniciales queden como evidencia revisable sin bloquear el pipeline por warnings. Cuando el equipo revise los falsos positivos, se puede endurecer el gate removiendo `-I` o haciendo fallar el job si los archivos `.exitcode` son distintos de `0`.
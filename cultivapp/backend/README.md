# CultivApp Backend

REST API for **CultivApp**, the digital farm logbook for small and medium-scale producers.

## Stack
- Node.js 20 + Express 4
- **SQLite + Prisma ORM** (sin servidor de base de datos externo)
- JWT authentication, bcrypt password hashing
- Zod input validation
- Helmet, CORS, rate limiting, Morgan + Winston logs
- Jest + Supertest for tests

## Quickstart (local, sin Docker)

```bash
cd backend
cp .env.example .env       # DATABASE_URL ya apunta a SQLite
npm install
npx prisma generate        # genera el cliente Prisma
npx prisma migrate deploy  # crea la base de datos SQLite (dev.db)
node prisma/seed.js        # datos de demo (opcional)
npm run dev
```

La API quedará disponible en `http://localhost:4000/api/v1`.

**No necesitas instalar PostgreSQL ni Docker.**

## Quickstart (Docker Compose, desde la raíz)

```bash
docker compose up --build
```

El archivo SQLite se persiste en un volumen Docker (`cultivapp_data`).

## Variables de entorno

| Variable | Default | Descripción |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | Ruta al archivo SQLite |
| `PORT` | `4000` | Puerto del servidor |
| `JWT_SECRET` | *(requerido)* | Clave secreta JWT |
| `JWT_EXPIRES_IN` | `7d` | Expiración del token |
| `BCRYPT_SALT_ROUNDS` | `10` | Rondas de bcrypt |
| `CORS_ORIGINS` | `*` | Orígenes permitidos (coma-separados) |
| `NODE_ENV` | `development` | Entorno |

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor con recarga automática (nodemon) |
| `npm start` | Servidor en producción |
| `npm run prisma:generate` | Genera el cliente Prisma |
| `npm run prisma:migrate` | Aplica migraciones (deploy) |
| `npm run prisma:seed` | Inserta datos de demo |
| `npm test` | Todos los tests |
| `npm run test:unit` | Solo tests unitarios |

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/v1/auth/register` | Registro de usuario |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/crops` | Listar cultivos |
| POST | `/api/v1/crops` | Crear cultivo |
| GET | `/api/v1/activities` | Listar actividades |
| GET | `/api/v1/expenses` | Listar gastos |
| GET | `/api/v1/supplies` | Listar insumos |
| GET | `/api/v1/reports/summary` | Resumen financiero |
| GET | `/api/v1/health` | Health check |

## Credenciales de demo (después de seed)

```
demo@cultivapp.com  / Demo1234!
admin@cultivapp.com / Admin1234!
```

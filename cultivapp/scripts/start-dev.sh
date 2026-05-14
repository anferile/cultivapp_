#!/usr/bin/env bash
# CultivApp - one-shot local dev bootstrap (SQLite, sin servidor externo)
set -euo pipefail
cd "$(dirname "$0")/.."

# --- Modo Docker ---
if command -v docker &> /dev/null; then
  echo ">> Iniciando API con Docker..."
  docker compose up -d api

  echo ">> Esperando que la API esté lista..."
  until curl -fsS http://localhost:4000/api/v1/health > /dev/null 2>&1; do
    printf "."
    sleep 2
  done
  echo -e "\n>> API lista."

  echo ">> Sembrando datos de demo..."
  docker compose exec api node prisma/seed.js

# --- Modo local (sin Docker) ---
else
  echo ">> Modo local (sin Docker)..."
  cd backend

  if [ ! -f ".env" ]; then
    cp .env.example .env
    echo ">> .env creado desde .env.example"
  fi

  echo ">> Instalando dependencias..."
  npm install

  echo ">> Generando cliente Prisma..."
  npx prisma generate

  echo ">> Aplicando migraciones SQLite..."
  npx prisma migrate deploy

  echo ">> Sembrando datos de demo..."
  node prisma/seed.js

  echo ">> Iniciando servidor..."
  npm run dev &
  sleep 3
  echo ">> API lista en http://localhost:4000"
fi

echo ""
echo ">> Credenciales de demo:"
echo "     demo@cultivapp.com  / Demo1234!"
echo "     admin@cultivapp.com / Admin1234!"

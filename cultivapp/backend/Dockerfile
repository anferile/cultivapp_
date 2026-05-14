FROM node:20-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

# SQLite requiere python3 y make para compilar mejor-sqlite3
RUN apk add --no-cache python3 make g++

# Install dependencies
FROM base AS deps
COPY package*.json ./
COPY prisma ./prisma
RUN npm install --production=false

# Build stage (Prisma client generation)
FROM deps AS build
COPY . .
RUN npx prisma generate

# Final image
FROM base AS runtime
RUN apk add --no-cache python3 make g++
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/src ./src
COPY --from=build /app/package*.json ./

# Directorio para la base de datos SQLite
RUN mkdir -p /app/data

EXPOSE 4000
CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]

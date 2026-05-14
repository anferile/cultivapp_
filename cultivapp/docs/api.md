# CultivApp — Referencia de la API

Base URL: `http://localhost:4000/api/v1` (configurable por `API_PREFIX`).

Todas las respuestas siguen el formato:
```json
{ "success": true,  "data": <payload> }
{ "success": false, "error": "mensaje", "details": [...] }
```

Las rutas autenticadas requieren el header `Authorization: Bearer <jwt>`.

---

## Auth

### `POST /auth/register`
```json
{ "fullName": "Juan", "email": "juan@x.com", "password": "Secreto1!" , "contact": "+57..." }
```
Respuestas: `201 { user, token }`, `400 BadRequest`, `409 Conflict`.

### `POST /auth/login`
```json
{ "email": "juan@x.com", "password": "Secreto1!" }
```
Respuestas: `200 { user, token }`, `401 Unauthorized`.

### `POST /auth/recover`
```json
{ "email": "juan@x.com" }
```

### `GET /auth/me`
Retorna el usuario autenticado.

### `PATCH /auth/me`
```json
{ "fullName": "Juan Pérez", "contact": "+57..." }
```

---

## Crops

| Método | Ruta | Cuerpo |
| --- | --- | --- |
| `GET` | `/crops` | — |
| `GET` | `/crops/archived` | — |
| `GET` | `/crops/:id` | — |
| `POST` | `/crops` | `{ name, type, location, sowingDate, expectedYield?, area?, status? }` |
| `PATCH` | `/crops/:id` | parcial |
| `POST` | `/crops/:id/archive` | `{ reason }` |
| `DELETE` | `/crops/:id` | — |

`status ∈ {ACTIVE, GROWING, HARVESTED, CANCELLED}`.

---

## Activities

| Método | Ruta | Cuerpo |
| --- | --- | --- |
| `GET` | `/activities?cropId&type&from&to&page&pageSize` | — |
| `GET` | `/activities/:id` | — |
| `POST` | `/activities` | `{ cropId, type, date, description, cost?, quantity?, unit? }` |
| `PATCH` | `/activities/:id` | parcial |
| `DELETE` | `/activities/:id` | — |

`type ∈ {IRRIGATION, FERTILIZATION, FUMIGATION, HARVEST, OTHER}`.

---

## Expenses

| Método | Ruta | Cuerpo |
| --- | --- | --- |
| `GET` | `/expenses?cropId&category&from&to&page&pageSize` | — |
| `GET` | `/expenses/:id` | — |
| `POST` | `/expenses` | `{ cropId, description, amount, category, date }` |
| `PATCH` | `/expenses/:id` | parcial |
| `DELETE` | `/expenses/:id` | — |

---

## Supplies

| Método | Ruta | Cuerpo |
| --- | --- | --- |
| `GET` | `/supplies` | — |
| `GET` | `/supplies/:id` | — |
| `POST` | `/supplies` | `{ name, category, unit, quantity?, unitCost?, supplier?, notes? }` |
| `PATCH` | `/supplies/:id` | parcial |
| `DELETE` | `/supplies/:id` | — |

---

## Reports

### `GET /reports/dashboard`
```json
{
  "totalCrops": 2,
  "cropsByStatus": [{ "status": "GROWING", "count": 1 }],
  "totalActivities": 4,
  "totalActivitiesCost": 355000,
  "totalExpensesCost": 495000,
  "totalInvested": 850000,
  "recentActivities": [...],
  "recentExpenses": [...]
}
```

### `GET /reports/activities-by-period?from&to&groupBy=month|day|year`
Agregación por periodo.

### `GET /reports/accumulated-costs`
Coste total (actividades + gastos) por cultivo.

### `GET /reports/productivity`
Rendimiento por cultivo (kg cosechados / área, costo por kg, cumplimiento del esperado).

### `GET /reports/mass-balance/:cropId`
Balance de masa simple: insumos (suma de `quantity` de actividades no-cosecha) – salidas (cosecha).

### `GET /reports/forecast?months=3`
Promedio móvil de los últimos 6 meses, proyectado N meses al futuro.

---

## Códigos de error
| Status | Significado |
| --- | --- |
| 400 | Validación falló (`details[]`) |
| 401 | JWT ausente o inválido |
| 403 | El recurso no pertenece al usuario |
| 404 | No encontrado |
| 409 | Conflicto (e.g. email duplicado) |
| 429 | Rate limit excedido |
| 500 | Error interno |

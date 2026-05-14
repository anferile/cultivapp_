# CultivApp — Documento de Diseño Arquitectónico

> Inspirado en la estructura recomendada por **ISO/IEC/IEEE 42010** (descripción de la arquitectura de sistemas y software).

---

## 1. Introducción

### 1.1 Propósito
Describir la arquitectura del sistema **CultivApp**, una plataforma para que pequeños y medianos productores registren cultivos, actividades agrícolas, gastos e insumos, y obtengan reportes, balance de masa y un pronóstico simple. Documenta los componentes, sus interacciones, decisiones, riesgos y la evolución prevista.

### 1.2 Alcance
El sistema cubre:
- Aplicación móvil (Flutter) para uso en campo.
- API REST (Node.js + Express + Prisma) para la lógica del dominio.
- Base de datos relacional (PostgreSQL).
- Pipeline CI/CD y despliegue con Docker.

Quedan fuera del alcance del MVP: pagos, marketplace de insumos y sincronización con sensores IoT.

### 1.3 Definiciones y acrónimos
| Término | Definición |
| --- | --- |
| **MVP** | Producto Mínimo Viable |
| **API** | Application Programming Interface |
| **REST** | Representational State Transfer |
| **JWT** | JSON Web Token |
| **ORM** | Object Relational Mapper |
| **CI/CD** | Continuous Integration / Continuous Delivery |
| **C4** | Modelo de diagramas de Simon Brown (Contexto, Contenedores, Componentes, Código) |
| **ADR** | Architecture Decision Record |
| **Balance de masa** | Diferencia entre entradas (insumos) y salidas (cosecha) por cultivo |

### 1.4 Referencias
- ISO/IEC/IEEE 42010:2022 — Architecture description.
- The C4 model for software architecture — Simon Brown.
- OWASP API Security Top 10 (2023).

---

## 2. Stakeholders y preocupaciones

### 2.1 Stakeholders
| Stakeholder | Interés principal |
| --- | --- |
| Productor agrícola (usuario final) | Registrar fácilmente actividades y ver el estado de sus cultivos. |
| Administrador / técnico agronómico | Visualizar reportes y validar buenas prácticas. |
| Equipo de desarrollo | Código mantenible, modular y testeable. |
| Equipo DevOps | Despliegues reproducibles, monitoreo, escalabilidad. |
| Profesor / evaluador académico | Coherencia técnica, justificación de decisiones, calidad. |

### 2.2 Preocupaciones arquitectónicas (concerns)
| Concern | Descripción |
| --- | --- |
| **Usabilidad** | La app debe ser usable por agricultores sin experiencia digital avanzada. |
| **Disponibilidad** | El backend debe estar disponible incluso si un nodo falla. |
| **Seguridad** | Datos personales y de explotación protegidos en tránsito y reposo. |
| **Escalabilidad** | Soportar el crecimiento desde decenas a miles de usuarios sin rediseño. |
| **Mantenibilidad** | Capas claras, pruebas automatizadas, dependencias mínimas. |
| **Portabilidad** | Despliegue local, nube o híbrido sin reescribir código. |

---

## 3. Drivers arquitectónicos

### 3.1 Requerimientos funcionales clave
- Registrar y administrar cultivos.
- Registrar actividades agrícolas (riego, fertilización, fumigación, cosecha).
- Registrar gastos e insumos.
- Consultar historiales y reportes.
- Calcular balance de masa básico.
- Generar pronóstico simple por promedios móviles.
- Autenticación y autorización por usuario.

### 3.2 Requerimientos no funcionales
| Atributo | Requisito |
| --- | --- |
| Seguridad | JWT, bcrypt (≥10 rounds), Helmet, CORS y rate-limit activos. |
| Rendimiento | P95 < 300 ms para CRUD; reportes < 1 s para hasta 10 k registros. |
| Disponibilidad | ≥ 99.0% mensual (MVP) — ≥ 99.5% en versión productiva. |
| Mantenibilidad | Cobertura de pruebas backend > 60% en lógica de servicios. |
| Observabilidad | Logs estructurados con `requestId`, healthcheck en `/health`. |

### 3.3 Restricciones
- Backend en JavaScript/Node.js (estándar del equipo).
- Frontend en Flutter (compatibilidad multi-plataforma).
- Base de datos relacional (PostgreSQL).
- Despliegue en contenedores (Docker).
- Sin servicios pagos externos en el MVP.

---

## 4. Diagrama de contexto (C4 — Nivel 1)

```mermaid
flowchart TB
  user([Productor agrícola])
  admin([Administrador / Técnico])
  cultivapp["CultivApp<br/>(Sistema)"]
  mail[/Servicio de correo<br/>(futuro)/]
  weather[/API meteorológica<br/>(futuro)/]

  user -->|Registra cultivos, actividades<br/>y consulta reportes| cultivapp
  admin -->|Supervisa y gestiona usuarios| cultivapp
  cultivapp -.->|Recuperación de contraseña| mail
  cultivapp -.->|Datos climáticos para alertas| weather
```

---

## 5. Arquitectura del sistema (C4 — Nivel 2, Contenedores)

```mermaid
flowchart LR
  user([Productor])

  subgraph Cliente
    APP["App Móvil<br/>Flutter (Dart)"]
  end

  subgraph Backend
    API["API REST<br/>Node.js + Express"]
    DB[("PostgreSQL 16")]
  end

  subgraph Infraestructura
    CI["GitHub Actions<br/>CI/CD"]
    REG["Container Registry"]
  end

  user --> APP
  APP -->|HTTPS / JSON / JWT| API
  API -->|Prisma| DB
  CI --> REG --> API
```

| Contenedor | Tecnología | Función |
| --- | --- | --- |
| App Móvil | Flutter 3 / Dart | UI multiplataforma, gestión de estado, llamadas HTTP. |
| API REST | Node.js 20 + Express 4 | Endpoints REST, autenticación, lógica de negocio. |
| Base de datos | PostgreSQL 16 | Persistencia transaccional. |
| CI/CD | GitHub Actions | Build, test y publicación de imágenes Docker. |

---

## 6. Componentes (C4 — Nivel 3)

### 6.1 Componentes del Backend
```mermaid
flowchart TB
  subgraph "Backend (Node.js)"
    R[Routes] --> M[Middlewares<br/>(auth, validate, errors)]
    M --> C[Controllers]
    C --> S[Services]
    S --> Repo[Repositories]
    Repo -->|Prisma Client| DB[(PostgreSQL)]
    V[Validators Zod] -.-> M
    L[Logger / Errors] -.-> M
    L -.-> C
    L -.-> S
  end
```

### 6.2 Estructura modular del backend
- `src/routes` — define rutas y aplica middlewares (`authenticate`, `validate(schema)`).
- `src/controllers` — *thin* HTTP handlers: parsean `req`, invocan servicios, retornan JSON.
- `src/services` — reglas de negocio (e.g., `crop.service.archive`, `report.service.massBalance`).
- `src/repositories` — único punto de acceso a Prisma; aislado para facilitar pruebas.
- `src/middlewares` — `auth`, `validate`, `errorHandler`, `notFoundHandler`.
- `src/utils` — `logger` (Winston), `errors` (`AppError` + subclases), `asyncHandler`.

### 6.3 Componentes de la App Móvil
```mermaid
flowchart TB
  subgraph "Frontend (Flutter)"
    Screens[Screens] --> State[AppState<br/>(Provider)]
    State --> ApiService[ApiService<br/>(http)]
    ApiService -->|HTTPS JSON| API[(API REST)]
    Models[Models] --- State
    Theme[Theme] --- Screens
    Widgets[SharedWidgets] --- Screens
  end
```

---

## 7. Modelo de dominio

```mermaid
classDiagram
  class User {
    +UUID id
    +String fullName
    +String email
    +String contact
    +Role role
  }
  class Crop {
    +UUID id
    +String name
    +String type
    +String location
    +Date sowingDate
    +Float area
    +Float expectedYield
    +CropStatus status
    +Boolean isArchived
  }
  class Activity {
    +UUID id
    +ActivityType type
    +Date date
    +String description
    +Float cost
    +Float quantity
    +String unit
  }
  class Expense {
    +UUID id
    +String description
    +Float amount
    +String category
    +Date date
  }
  class Supply {
    +UUID id
    +String name
    +String category
    +String unit
    +Float quantity
    +Float unitCost
  }

  User "1" --> "*" Crop
  Crop "1" --> "*" Activity
  Crop "1" --> "*" Expense
  User "1" --> "*" Supply
```

---

## 8. Modelo de datos

```mermaid
erDiagram
  USERS ||--o{ CROPS : owns
  USERS ||--o{ SUPPLIES : owns
  CROPS ||--o{ AGRICULTURAL_ACTIVITIES : has
  CROPS ||--o{ EXPENSES : has

  USERS {
    uuid id PK
    string full_name
    string email UK
    string contact
    string password
    enum role
    timestamp created_at
    timestamp updated_at
  }
  CROPS {
    uuid id PK
    uuid user_id FK
    string name
    string type
    string location
    timestamp sowing_date
    float expected_yield
    float area
    enum status
    bool is_archived
    string archive_reason
    timestamp archived_at
    timestamp created_at
    timestamp updated_at
  }
  AGRICULTURAL_ACTIVITIES {
    uuid id PK
    uuid crop_id FK
    enum type
    timestamp date
    string description
    float cost
    float quantity
    string unit
    timestamp created_at
    timestamp updated_at
  }
  EXPENSES {
    uuid id PK
    uuid crop_id FK
    string description
    float amount
    string category
    timestamp date
    timestamp created_at
    timestamp updated_at
  }
  SUPPLIES {
    uuid id PK
    uuid user_id FK
    string name
    string category
    string unit
    float quantity
    float unit_cost
    string supplier
    string notes
    timestamp created_at
    timestamp updated_at
  }
```

Restricciones físicas: claves foráneas con `ON DELETE CASCADE`, índices en `user_id`, `crop_id`, `status`, `date`, `category`, `type`. La tabla `users` lleva un índice único en `email`.

---

## 9. Diagramas de secuencia clave

### 9.1 Registro de usuario
```mermaid
sequenceDiagram
  participant U as Usuario
  participant APP as App Flutter
  participant API as API REST
  participant DB as PostgreSQL

  U->>APP: Completa formulario de registro
  APP->>API: POST /auth/register { fullName, email, password }
  API->>API: validate(registerSchema)
  API->>DB: SELECT user WHERE email=...
  alt email no existe
    API->>API: bcrypt.hash(password)
    API->>DB: INSERT users
    DB-->>API: user creado
    API->>API: jwt.sign({sub, role, email})
    API-->>APP: 201 { user, token }
    APP->>APP: guarda token (SharedPreferences)
    APP-->>U: navegar a dashboard
  else email ya existe
    API-->>APP: 409 ConflictError
    APP-->>U: mensaje de error
  end
```

### 9.2 Registrar actividad agrícola
```mermaid
sequenceDiagram
  participant U as Usuario
  participant APP as App Flutter
  participant API as API REST
  participant DB as PostgreSQL

  U->>APP: Selecciona cultivo + tipo + datos
  APP->>API: POST /activities (Bearer JWT)
  API->>API: authenticate(JWT)
  API->>API: validate(createActivitySchema)
  API->>DB: SELECT crops WHERE id=cropId AND user_id=...
  alt cultivo pertenece al usuario
    API->>DB: INSERT agricultural_activities
    DB-->>API: actividad creada
    API-->>APP: 201 { activity }
    APP-->>U: feedback visual
  else ajeno
    API-->>APP: 403 ForbiddenError
  end
```

### 9.3 Consulta de dashboard (lectura agregada)
```mermaid
sequenceDiagram
  participant APP as App Flutter
  participant API as API REST
  participant DB as PostgreSQL

  APP->>API: GET /reports/dashboard
  API->>DB: COUNT(crops), GROUP BY status
  API->>DB: SUM(activities.cost), COUNT(activities)
  API->>DB: SUM(expenses.amount)
  API->>DB: SELECT recent activities (5)
  API->>DB: SELECT recent expenses (5)
  API-->>APP: 200 { totals, recent[] }
```

---

## 10. Arquitectura de despliegue

```mermaid
flowchart TB
  subgraph "Estación de desarrollo"
    DEV[Developer machine]
  end

  subgraph "GitHub"
    REPO[Repositorio]
    GHA[GitHub Actions]
    GHCR[GitHub Container Registry]
  end

  subgraph "Cloud (target)"
    LB[Load Balancer / Reverse Proxy]
    API1[Contenedor API #1]
    API2[Contenedor API #2]
    DB[(PostgreSQL gestionada)]
    LOGS[Stack de logs/observabilidad]
  end

  DEV --> REPO --> GHA --> GHCR --> API1 & API2
  LB --> API1
  LB --> API2
  API1 --> DB
  API2 --> DB
  API1 --> LOGS
  API2 --> LOGS
```

**Local:** un único `docker compose up` levanta `db` y `api` con healthcheck y volumen persistente.
**Producción:** la imagen publicada en el registry se despliega tras dos réplicas detrás de un balanceador, conectadas a una base PostgreSQL gestionada.

---

## 11. Decisiones arquitectónicas (ADR)

| ID | Decisión | Justificación | Consecuencias |
| --- | --- | --- | --- |
| ADR-01 | Arquitectura **monolítica modular en capas** para el MVP | Menor complejidad operativa; capas (routes → controllers → services → repositories) permiten extraer microservicios cuando sea necesario. | Single point of failure inicial; mitigado con réplicas y monitoreo. |
| ADR-02 | **PostgreSQL** como motor único | Consistencia ACID, soporte de `enum`, vistas materializadas para reportes, vasto soporte cloud. | Limitaciones para datos sin esquema; mitigado con `JSONB` si surge necesidad. |
| ADR-03 | **Prisma** como ORM | Type-safety, migraciones declarativas, comunidad activa. | Acoplamiento al esquema Prisma; aislamiento via repositorios. |
| ADR-04 | **JWT** sin refresh tokens en el MVP | Simplicidad e implementación rápida. | Riesgo de tokens robados; mitigado con expiración corta y rotación en versión futura. |
| ADR-05 | **Flutter** para el cliente | Soporte Android/iOS con un solo código, hot-reload, gran ecosistema de widgets. | Equipo debe aprender Dart; mitigado con paridad de productividad demostrada. |
| ADR-06 | **Zod** para validación de entradas | Esquemas declarativos, integración natural con Express, mensajes claros. | Otra librería en el bundle del backend; trade-off aceptable. |
| ADR-07 | **Docker + Compose** para todos los entornos | Reproducibilidad y onboarding inmediato. | Necesidad de Docker en el equipo. |
| ADR-08 | **Pronóstico básico por promedios móviles** (no ML) | Suficiente para MVP académico; sin dependencias pesadas. | Precisión limitada; ADR posterior introducirá modelos estadísticos o ML. |

---

## 12. Riesgos arquitectónicos

| Riesgo | Impacto | Probabilidad | Mitigación |
| --- | --- | --- | --- |
| Token JWT expuesto en cliente | Alto | Media | HTTPS obligatorio en producción; expiración corta; futura introducción de refresh tokens y revocación. |
| Crecimiento de la tabla `agricultural_activities` | Medio | Alta | Índices por `crop_id` y `date`; particionado por año en una segunda fase. |
| Pérdida de conectividad en campo | Alto | Alta | Operación local en la app + sincronización diferida (roadmap). |
| Cambios incompatibles en Prisma | Medio | Baja | Migraciones versionadas en `prisma/migrations`; CI obligatoria. |
| Inyección de datos sucios desde el cliente | Medio | Media | Validación Zod centralizada; sanitización antes de persistir. |
| Dependencia de un único proveedor cloud | Bajo | Media | Imágenes Docker portables; configuración 12-factor. |

---

## 13. Roadmap de evolución

1. **Fase 1 (MVP — entregable actual)**
   - CRUD de cultivos, actividades, gastos, insumos.
   - Reportes básicos, balance de masa simple, pronóstico por promedio móvil.
   - Despliegue local con Docker Compose; CI con GitHub Actions.
2. **Fase 2 (3–6 meses)**
   - Imágenes y evidencias por actividad (object storage).
   - Sincronización offline en el cliente.
   - Refresh tokens, revocación, MFA opcional.
3. **Fase 3 (6–12 meses)**
   - Integración con APIs meteorológicas y alertas.
   - Métricas (Prometheus) y trazas distribuidas (OpenTelemetry).
   - Modelos predictivos más robustos (regresión, ARIMA) para producción esperada y consumo de insumos.
4. **Fase 4 (>12 meses)**
   - Marketplace de insumos.
   - Multi-finca/multi-empresa con roles avanzados.
   - Posible extracción de microservicios (Reports, Forecast) si la carga lo justifica.

---

## Anexo A — Vista lógica de datos vs. de aplicación
Una misma entidad (p. ej. `Crop`) tiene tres representaciones complementarias: la **clase de dominio** (UML), la **tabla relacional** (ER) y el **modelo Prisma**. Las tres se mantienen alineadas en `frontend/lib/models/models.dart`, `backend/prisma/schema.prisma` y la documentación.

## Anexo B — Atributos de calidad y cómo se satisfacen
| Atributo | Tácticas aplicadas |
| --- | --- |
| Seguridad | Hashing bcrypt, JWT, Helmet, CORS configurable, rate limit, validación Zod. |
| Mantenibilidad | Separación de responsabilidades en 4 capas; tests automatizados; ESLint. |
| Escalabilidad | API sin estado (JWT), conexión a base de datos vía pool, lista para horizontalizarse. |
| Observabilidad | Logger Winston + Morgan, endpoint `/health`, fácil integración con Prometheus/Grafana. |
| Portabilidad | 12-factor app, imágenes Docker oficiales, sin dependencias propietarias. |

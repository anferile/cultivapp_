# CultivApp — Casos de prueba

Esta sección documenta los casos de prueba **implementados** (automatizados con Jest + Supertest) y los **manuales** sugeridos para validar el flujo end-to-end del MVP.

---

## 1. Pruebas automatizadas

### 1.1 Unit — `tests/unit/auth.validator.test.js`
| ID | Caso | Entrada | Esperado |
| --- | --- | --- | --- |
| UA-01 | Registro rechaza contraseñas cortas | `password = "123"` | `success = false` |
| UA-02 | Registro acepta datos válidos | `password = "StrongP4ss"` | `success = true` |
| UA-03 | Login requiere ambos campos | `{ email }` | `success = false` |
| UA-04 | Email se normaliza a minúsculas | `TEST@CULTIV.COM` | `data.email == test@cultiv.com` |

### 1.2 Unit — `tests/unit/errors.test.js`
| ID | Caso | Esperado |
| --- | --- | --- |
| UE-01 | `AppError` lleva `statusCode` | `418` |
| UE-02 | `BadRequest=400, Unauthorized=401, Forbidden=403, NotFound=404, Conflict=409` | OK |

### 1.3 Unit — `tests/unit/forecast.test.js`
| ID | Caso | Esperado |
| --- | --- | --- |
| UF-01 | Moving average con historial vacío | `0` |
| UF-02 | Media aritmética de [100,200,300] | `200` |
| UF-03 | Promedio de un único valor | `42` |

### 1.4 Integration — `tests/integration/health.test.js`
| ID | Caso | Esperado |
| --- | --- | --- |
| IH-01 | `GET /api/v1/health` | `200`, `success=true`, `status=ok` |
| IH-02 | Ruta inexistente | `404` |
| IH-03 | Ruta protegida sin token | `401` |

### 1.5 Integration — `tests/integration/validate-middleware.test.js`
| ID | Caso | Esperado |
| --- | --- | --- |
| IV-01 | Login con campos faltantes | `400` con `details[]` |
| IV-02 | Registro con contraseña corta | `400` |

### Ejecución
```bash
cd backend
npm test
```

---

## 2. Casos de prueba manuales (end-to-end)

### 2.1 Registro y login
| ID | Pasos | Esperado |
| --- | --- | --- |
| E-01 | Abrir app → Registrarse con email nuevo, contraseña segura | Cuenta creada, redirige al dashboard. |
| E-02 | Cerrar sesión y volver a iniciar | Recupera estado del usuario y datos del backend. |
| E-03 | Registro con email duplicado | Mensaje "El email ya está registrado". |

### 2.2 Cultivos
| ID | Pasos | Esperado |
| --- | --- | --- |
| C-01 | Crear cultivo "Maíz Norte" con fecha actual | Aparece en el listado y dashboard. |
| C-02 | Editar nombre del cultivo | Cambio persiste tras refresh. |
| C-03 | Archivar cultivo con motivo "cosecha completa" | Pasa a *Archivados / Cosechados*. |
| C-04 | Eliminar cultivo | Desaparece y sus actividades/gastos también. |

### 2.3 Actividades agrícolas
| ID | Pasos | Esperado |
| --- | --- | --- |
| A-01 | Registrar actividad de Riego con costo 25.000 | Aparece en historial del cultivo y en *Actividades*. |
| A-02 | Filtrar por tipo "Fertilización" en historial | Solo muestra actividades de ese tipo. |
| A-03 | Eliminar actividad | Sale del listado; total invertido se actualiza. |

### 2.4 Gastos
| ID | Pasos | Esperado |
| --- | --- | --- |
| G-01 | Registrar gasto "Semillas certificadas" $220.000 | Aparece en listado y suma al total invertido. |
| G-02 | Eliminar gasto | Total invertido se reduce. |

### 2.5 Reportes
| ID | Pasos | Esperado |
| --- | --- | --- |
| R-01 | Abrir dashboard | Muestra contadores y últimas actividades/gastos. |
| R-02 | Consultar `/reports/forecast` desde la app | Devuelve proyecciones para los próximos 3 meses. |
| R-03 | Consultar `/reports/mass-balance/:cropId` | Suma de entradas vs salidas, eficiencia (output/input). |

### 2.6 Seguridad
| ID | Pasos | Esperado |
| --- | --- | --- |
| S-01 | Llamada sin token a `/crops` | `401 Unauthorized`. |
| S-02 | Llamada con token de otro usuario a un crop ajeno | `403 Forbidden`. |
| S-03 | Disparar > `RATE_LIMIT_MAX` peticiones en la ventana | `429 Too Many Requests`. |

---

## 3. Evidencia de ejecución
Al correr `npm test` desde `backend/`, Jest publica el reporte en consola con cada caso individual; cuando se ejecuta en CI los logs quedan archivados como artifact del job `backend-test` en GitHub Actions.

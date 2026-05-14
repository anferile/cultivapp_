# CultivApp - Frontend

Aplicación Flutter para la bitácora digital agrícola CultivApp.

## Pasos exactos para correr en Chrome (sin Android Studio)

Estos son los pasos en orden, tal como funcionan:

### 1. Inicializar el proyecto Flutter

```bash
cd frontend
flutter create .
```

> Esto regenera los archivos de plataforma faltantes (web/, android/, etc.) sin tocar tu código en `lib/`.

### 2. Habilitar soporte web

```bash
flutter config --enable-web
```

### 3. Correr en Chrome con la URL del backend

```bash
flutter run --dart-define=API_BASE_URL=http://localhost:4000/api/v1
```

Flutter detecta Chrome automáticamente. Si pide elegir dispositivo, selecciona `Chrome`.

---

## Requisitos

- [Flutter SDK](https://flutter.dev/docs/get-started/install) >= 3.0.0
- Google Chrome instalado
- Backend corriendo en `http://localhost:4000` (ver `../backend/README.md`)

## Correr el backend primero

```bash
cd ../backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
node prisma/seed.js   # opcional: carga usuarios de prueba
npm run dev
```

Credenciales de prueba (si corriste el seed):
```
demo@cultivapp.com  / Demo1234!
admin@cultivapp.com / Admin1234!
```

## Registrar un usuario nuevo

Si no corriste el seed, regístrate directamente desde la app en la pantalla de registro.

## Cambiar la URL del backend

Edita `lib/services/api_config.dart` o pásala con `--dart-define`:

```bash
flutter run --dart-define=API_BASE_URL=http://MI_IP:4000/api/v1
```

## Build web para producción

```bash
flutter build web --release --dart-define=API_BASE_URL=https://mi-backend.com/api/v1
# Archivos generados en: build/web/
```

## Estructura del proyecto

```
lib/
  main.dart                # Punto de entrada
  models/models.dart       # Modelos: Crop, Activity, Expense, AppUser
  state/app_state.dart     # Estado global (Provider) — solo modo API
  services/
    api_service.dart       # Cliente HTTP
    api_config.dart        # URL base (--dart-define=API_BASE_URL)
  screens/                 # Pantallas
  widgets/                 # Widgets reutilizables
  theme/app_theme.dart     # Colores y tema
assets/
  images/                  # logo_dark.png, logo_light.png
```

## Pantallas

| Pantalla | Descripción |
|---|---|
| Login | Inicio de sesión |
| Registro | Crear cuenta |
| Dashboard | Resumen general |
| Cultivos | Lista de cultivos activos |
| Detalle de cultivo | Actividades y gastos por cultivo |
| Actividades | Historial de actividades |
| Gastos | Registro de gastos |
| Cosechados | Cultivos archivados |
| Alertas | Cultivos sin actividad reciente |
| Perfil | Modo oscuro, acerca de, cerrar sesión |
| Manual | Guía de uso |

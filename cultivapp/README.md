# CultivApp

## Ejecutar Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

El backend correrá en:

```text
http://localhost:4000/api/v1
```

---

## Ejecutar Frontend

```bash
cd frontend
flutter pub get
flutter config --enable-web
flutter run -d chrome --dart-define=API_BASE_URL=http://localhost:4000/api/v1
```

La aplicación abrirá automáticamente en Chrome para no depender de android studio.

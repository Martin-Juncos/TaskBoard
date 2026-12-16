# TaskBoard

TaskBoard es un proyecto organizado en dos partes: la API REST del backend está en [`api/`](./api/) y la base del frontend en [`client/`](./client/).

## Estructura

```text
TaskBoard/
├─ api/       Backend Node.js, TypeScript, Express y PostgreSQL
├─ client/    Frontend React, Next.js, TypeScript y Tailwind
└─ README.md  Guía general del proyecto
```

## Desarrollo local

En una terminal, iniciá el backend configurado según [`api/README.md`](./api/README.md):

```bash
cd api
npm ci
npm run dev
```

En otra terminal desde la raíz, iniciá el frontend:

```bash
cd client
npm ci
npm run dev
```

El backend usa `http://localhost:3000` por defecto (configurable mediante PORT) y el frontend `http://localhost:3001`. Usá puertos distintos si cambiás la configuración.

Login, registro y tickets se conectan a la API mediante rutas internas de Next. `/mi-tablero` muestra tickets reales; `/tickets/nuevo` y `/tickets/:id` permiten crear, consultar y editar según permisos. Consultá [`client/README.md`](./client/README.md) para configurar `API_BASE_URL` y conocer el alcance actual. Cada aplicación mantiene sus dependencias y lockfile propios; no hay un proyecto npm en la raíz.

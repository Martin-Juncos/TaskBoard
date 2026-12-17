# TaskBoard

TaskBoard es un tablero Kanban para organizar tickets de desarrollo. El repositorio contiene la [API REST](./api/README.md) y el [cliente web](./client/README.md), que se ejecutan por separado.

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

Next valida la sesión contra `GET /api/auth/me`. Actualizá el backend y el cliente juntos al desplegar esta versión: el cliente depende de ese endpoint.

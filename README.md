# TaskBoard

[![Ver Demo](https://img.shields.io/badge/Demo-Visitar_TaskBoard-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://task-board-ivory-pi.vercel.app/login)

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

Login, registro y tickets se conectan a la API mediante rutas internas de Next. `/mi-tablero` muestra tickets reales; `/tickets/nuevo` y `/tickets/:id` permiten crear, consultar y editar según permisos. Consultá [`client/README.md`](./client/README.md) para configurar `API_BASE_URL`. API y cliente conservan sus dependencias y archivos de bloqueo propios. La raíz contiene la configuración del CLI de Neon y permite compilar ambas aplicaciones con `npm run build` una vez instaladas sus dependencias.

Next valida la sesión contra `GET /api/auth/me`. Actualizá el backend y el cliente juntos al desplegar esta versión: el cliente depende de ese endpoint.

## Usar PostgreSQL de Neon

Ejecutá `neon deploy` desde la raíz del proyecto vinculado para actualizar el `.env.local` generado. Ese archivo y el vínculo local `.neon` están excluidos de Git. `npm run dev` desde `api/` conserva la conexión local; para elegir Neon explícitamente, usá `npm run dev:neon` desde `api/` (Node 24 recomendado). La API toma la URL de Neon y conserva sus ajustes JWT desde su entorno local; el cliente sigue hablando solo con la API.

Para las migraciones, usá la conexión directa `DATABASE_URL_UNPOOLED` en lugar de la conexión con pool. Verificá la rama y la base de destino antes de aplicar migraciones. En el hosting de la API, configurá `DATABASE_URL` como secreto; no la agregues al frontend.

*Hecho con mucho ☕ y ♥️ por el Profe Mercho*

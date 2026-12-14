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

El cliente ofrece una interfaz demostrativa con tablero, login y registro visuales; todavía no consume la API ni guarda datos, y las tarjetas son ficticias. Consultá [`client/README.md`](./client/README.md) para conocer su alcance, los contratos revisados y los comandos. Cada aplicación mantiene sus dependencias y lockfile propios; no hay un proyecto npm en la raíz.

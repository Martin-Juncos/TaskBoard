# TaskBoard — Frontend

Frontend de TaskBoard: React, Next.js App Router, TypeScript estricto y Tailwind CSS. Incluye una interfaz demostrativa adaptable con tablero, login y registro visuales. **Todavía no se conecta a la API ni guarda datos**; los tickets son ficticios.

## Instalación y comandos

Desde la raíz de TaskBoard:

```bash
cd client
npm ci
npm run dev
```

Abrí `http://localhost:3001`. El backend usa el puerto 3000 por defecto y se inicia aparte desde `api/`. Si configuraste otro puerto en el backend, verificá que no coincida con 3001.

| Comando desde client/ | Propósito |
| --- | --- |
| `npm run dev` | Desarrollo en puerto 3001. |
| `npm run build` | Compilación de producción. |
| `npm start` | Servidor de producción en puerto 3001, después de compilar. |
| `npm run typecheck` | Comprobación de tipos sin emitir JavaScript. |

Se requiere Node.js 20.9 o superior; el entorno local se verificó con Node 24. Las versiones exactas están en `package.json` y `package-lock.json`: Next 16.5.1, React/React DOM 19.3.1, TypeScript 5.9.3 y Tailwind 4.3.5. Se mantiene TypeScript 5 para evitar una actualización mayor innecesaria en este bloque.

Configuración consultada mediante Context7: [instalación de Next.js](https://nextjs.org/docs/app/getting-started/installation) y [Tailwind con Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs). No se agregaron Redux, Zustand, formularios externos ni bibliotecas de componentes.

## Estructura y límites

`src/app/` contiene el layout, estilos globales y páginas `/`, `/login` y `/registro`. `src/components/` contiene el encabezado compartido, el formulario visual de acceso/registro y la tarjeta de ticket. PostCSS integra Tailwind; TypeScript verifica el código.

## Interfaz actual

- Base visual compartida: colores, tipografía, espaciado, campos, botones y foco visible.
- Encabezado con navegación a tablero, ingreso y creación de cuenta.
- Login y registro con campos etiquetados; los botones son demostrativos y no envían información.
- Tablero adaptable con los estados `pending`, `in_progress`, `in_review`, `completed` y `blocked`.
- Aviso visible de que las tarjetas y sus datos son ficticios.
- Navegación por teclado con enlace para saltar al contenido y foco claramente visible.

Todavía no hay sesión, validación conectada, búsquedas, filtros ni operaciones de tickets. La interfaz no sustituye las autorizaciones del backend.

Cuando se implemente la integración, el frontend consumirá la API: no accederá a PostgreSQL ni importará modelos o secretos de `api/`. La sesión y la estrategia de comunicación entre aplicaciones se definirán antes del bloque de autenticación. No hay variables de entorno del cliente todavía ni cambios en CORS del backend.

## Contratos de la API revisados

Resumen contrastado con rutas, controladores, servicios, validaciones y repositorios actuales. Documentación completa y ejemplos: [README del backend](../api/README.md).

Todas las rutas de tickets y usuarios requieren `Authorization: Bearer <token>`. Registro, login y salud son públicos. Los errores tienen formato `{ "error": { "code": "CODIGO", "message": "Descripción" } }`; el cliente deberá tratar `400` (validación), `401` (autenticación), `403` (permisos), `404` (recurso ausente) y `500` (error interno).

### Autenticación y usuarios

| Método y ruta | Entrada | Respuesta exitosa |
| --- | --- | --- |
| `GET /health` | Sin cuerpo | `200`, `{ "status": "ok" }`. |
| `POST /api/auth/register` | `{ name, email, password }` | `201`, usuario con id, name, email, role y fechas; nunca hash. El rol inicial es developer. |
| `POST /api/auth/login` | `{ email, password }` | `200`, **solo `{ token }`**, no un objeto de usuario. |
| `GET /api/users` | Bearer JWT | `200`, array de `{ id, name, email, role }`. |
| `PATCH /api/users/:id/role` | `{ role: "admin" o "developer" }` | `200`, usuario público actualizado; solo administradores. |

Registro exige nombre, email válido y contraseña; duplicados responden `400`. Login inválido responde `401` sin distinguir email inexistente de contraseña incorrecta. El JWT identifica al usuario por `sub` y contiene el rol; decodificarlo en la interfaz no sustituye la verificación del backend. No existe una ruta `/me` actual: no asumir que está disponible.

### Tickets

| Método y ruta | Entrada | Respuesta exitosa |
| --- | --- | --- |
| `GET /api/tickets` | Filtros por query | `200`, array de tickets, o agrupación por estado. |
| `GET /api/tickets/:id` | ID entero positivo | `200`, ticket. |
| `POST /api/tickets` | Datos de creación | `201`, ticket creado. |
| `PUT /api/tickets/:id` | Campos editables a modificar | `200`, ticket actualizado; aunque usa PUT, admite actualización parcial. |
| `PATCH /api/tickets/:id/status` | `{ status }` | `200`, ticket actualizado. |
| `POST /api/tickets/:id/regenerate-suggestions` | Sin cuerpo necesario | `200`, ticket con sugerencias regeneradas. |
| `DELETE /api/tickets/:id` | Sin cuerpo | `200`, `{ message: "Ticket eliminado correctamente." }`; solo admin. |

Creación requiere `title` (1–200 caracteres tras recortar espacios), `type`, `priority`, `status` y `dueDate` (fecha real `YYYY-MM-DD`). Campos opcionales: `description` (hasta 10000 caracteres), `assigneeId`, `branchType`, `branchName`, `commitType`, `commitScope`, `commitDescription`. La API asigna `createdById`; el cliente no lo envía. Las sugerencias omitidas se generan en la creación. Cambiar el título no las regenera automáticamente.

Valores del dominio:
- Tipo: `feature`, `bug`, `task`.
- Prioridad: `low`, `medium`, `high`, `urgent`.
- Estado: `pending`, `in_progress`, `in_review`, `completed`, `blocked`.

Un ticket devuelve los campos anteriores más `id`, `createdById`, `createdAt`, `updatedAt`, `completed` y `alert`. `description`, asignación y sugerencias pueden ser nulos. Las fechas de auditoría se serializan como texto JSON; `dueDate` conserva el formato de fecha sin hora. `completed` y `alert` son calculados por la API, no campos editables.

Filtros combinables: `search` (título/descripción, hasta 200 caracteres), `status`, `priority`, `type`, `assigneeId` (entero positivo), `mine=true|false`, `unassigned=true|false`, `groupBy=status`.

`mine=true` significa **asignados al usuario autenticado**, no creados por él. Los filtros se intersectan; combinaciones incompatibles devuelven una lista vacía. `groupBy=status` devuelve un objeto con las cinco claves de estado y arrays, incluso vacíos. Sin agrupación, el listado es un array ordenado por ID ascendente y no tiene paginación actual.

### Permisos y precauciones

- Admin puede editar y eliminar cualquier ticket y cambiar roles.
- Developer puede editar tickets propios o asignados y tomar uno libre; no reasignarlo arbitrariamente a otro usuario.
- Cambiar estado requiere ser responsable, salvo admin; un developer que cambia el estado de un ticket libre queda asignado automáticamente.
- Regenerar sugerencias requiere ser admin, autor o responsable.
- La interfaz puede ocultar acciones, pero el backend siempre debe validar permisos.
- Limitación actual: la creación acepta `assigneeId` sin comprobar la regla de autoasignación del developer. No se corregirá silenciosamente en este bloque; deberá revisarse antes de habilitar ese selector.

## Alcance pendiente

La integración de formularios, sesión segura, conexión HTTP, datos reales de tickets, filtros y permisos visuales se implementará en bloques posteriores. No se ejecutan escrituras contra la base de datos para validar esta interfaz.

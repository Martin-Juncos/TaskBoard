# TaskBoard — Frontend

Frontend de TaskBoard: React, Next.js App Router, TypeScript estricto y Tailwind CSS. Incluye registro y login reales, tablero privado conectado, detalle y formulario compartido de creación/edición. La portada redirige a `/mi-tablero`; ya no hay tickets ficticios.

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

`src/app/` contiene el layout, estilos globales, páginas `/`, `/login`, `/registro`, `/mi-tablero` y rutas HTTP internas en `api/`. `src/components/` contiene el encabezado, formulario, tarjeta y estado de conexión. `src/lib/` concentra la comunicación con la API y la sesión. PostCSS integra Tailwind; TypeScript verifica el código.

## Interfaz actual

- Base visual compartida: colores, tipografía, espaciado, campos, botones y foco visible.
- Encabezado con navegación a tablero, ingreso y creación de cuenta.
- Login y registro con campos etiquetados; ahora envían datos a rutas internas de Next y muestran errores de la API.
- Tablero conectado con carga, lista vacía, error y reintento; estados `pending`, `in_progress`, `in_review`, `completed` y `blocked`.
- Detalle en `/tickets/:id`, creación en `/tickets/nuevo`, edición, cambio de estado, toma de tickets libres y eliminación administrativa con confirmación.
- Navegación por teclado con enlace para saltar al contenido y foco claramente visible.

La sesión JWT se guarda en una cookie `httpOnly`, `SameSite=Lax` y `Secure` en producción. El token no se expone al código del navegador ni se guarda en `localStorage`. Next consulta `/api/users` con el token para validar la sesión y mostrar el nombre del usuario. `/mi-tablero` y `/tickets/:id` requieren sesión válida; si está vencida redirige a login, y si la API está caída muestra un error sin redirigir en bucle. El botón «Salir» borra la cookie. Las mutaciones internas rechazan orígenes distintos al de la aplicación.

El navegador se comunica solo con las rutas de Next en su propio origen (`localhost:3001`); Next se comunica con el backend (`localhost:3000` por defecto). Por eso no se necesita cambiar CORS ni exponer el JWT o credenciales de PostgreSQL. `API_BASE_URL` se configura **solo en el servidor de Next**: copiá `client/.env.example` a `client/.env.local` si necesitás otra URL. No uses el prefijo `NEXT_PUBLIC_` para esta variable. En producción configurá la URL interna del backend y serví Next por HTTPS para la cookie segura. `GET /api/health` comprueba la conexión sin escribir datos; las pantallas privadas muestran si la API no responde.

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

Implementados: búsqueda por título/descripción, filtros combinables, limpieza de filtros, sugerencias copiables y regeneración explícita con confirmación. `/usuarios` lista usuarios autenticados; solo administradores ven el selector de roles y cada cambio exige confirmación. Los valores `completed` y `alert` se muestran tal como los entrega la API, sin recalcularlos. La edición no envía campos de sugerencias Git; cambiar el título las conserva. Los desarrolladores solo pueden elegir autoasignarse al crear y tomar tickets libres; los administradores pueden seleccionar otros usuarios. **Registro y login sí escriben/consultan datos reales** cuando los usás; no los pruebes sobre una base que quieras conservar sin revisar el entorno activo.

## Validación del bloque de tickets

Build verificado y prueba integrada Next → Express → PostgreSQL aprobada sobre DATABASE_URL_TEST aislada: registro, email duplicado, login, CRUD completo, permisos, asignación, completed/alert, conservación de sugerencias Git y logout. Se comprobaron respuestas 200, 201, 400, 401, 403 y 404. Solo se eliminaron los fixtures creados por la prueba, sin truncar tablas. Esta validación ejercita las rutas HTTP reales; no reemplaza una prueba visual de los formularios en el navegador.

Revisión visual en navegador: registro exitoso, login, creación/edición de ticket, conservación de sugerencias Git, selector de estado, ticket inexistente y logout comprobados. Vista móvil de 390 px sin desbordamiento horizontal; navegación Tab con foco visible. Se corrigió un falso error de conexión al limpiar el formulario después de registrar. La eliminación administrativa se validó por HTTP, no visualmente.

## Filtros y funciones complementarias

El tablero permite buscar por título y descripción y combinar estado, prioridad, tipo y responsable. «Mis tickets» significa asignados al usuario autenticado. Los filtros se aplican juntos al pulsar «Aplicar filtros» y se envían a la API; no se recalculan sus reglas en el navegador. «Limpiar filtros» restablece la consulta. La interfaz distingue una base sin tickets de una consulta sin resultados. Combinar «Mis tickets» y «Sin asignar» no devuelve resultados.

El detalle permite copiar rama y commit y regenerar las sugerencias explícitamente, con confirmación, sin cambiar título ni otros campos. El portapapeles necesita un contexto seguro (HTTPS o localhost); ante un bloqueo se informa que se puede copiar manualmente.

La prueba integrada aislada también verificó búsqueda por descripción combinada con estado/prioridad/tipo, filtros de responsable y propios, resultados vacíos, regeneración y cambio de rol permitido/rechazado. Typecheck y build aprobados. Revisión visual aprobada en escritorio y móvil (390 px, sin desbordamiento horizontal): filtros combinados, mensaje sin resultados, limpieza, listado de usuarios, cambio de rol con cuenta administrativa temporal y ausencia de selectores para desarrolladores. Los botones de copiar rama y commit se comprobaron contra el contenido real del portapapeles; la regeneración actualizó las sugerencias y mostró confirmación de éxito.
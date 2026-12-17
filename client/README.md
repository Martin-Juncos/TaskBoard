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

`src/app/` contiene el layout raíz, estilos globales y rutas HTTP internas en `api/`. Login y registro presentan únicamente el formulario y un enlace para alternar entre ambos. El grupo `(privado)/` comparte la cabecera de navegación entre `/mi-tablero`, `/tickets/[id]` y `/usuarios`, sin cambiar sus URLs. `src/components/` contiene el encabezado, formularios y tarjetas; `src/lib/` concentra la comunicación con la API y la sesión. PostCSS integra Tailwind; TypeScript verifica el código.

En el tablero, arrastrá un ticket asignado a vos a otra columna para guardar su nuevo estado. Si usás teclado o celular, abrí el detalle y usá el selector **Estado**. El tablero vuelve a aplicar los filtros después de guardar, por lo que el ticket puede dejar de verse si ya no coincide con ellos.

## Interfaz actual

- Fondo crema `#F4F2E3` y Space Mono local para la marca y el título del tablero. `public/` incluye el logo y las fuentes; React Icons acompaña las etiquetas sin reemplazarlas.
- La cabecera privada enlaza a Tablero y Usuarios e incluye la opción de salir. Ingreso y registro no muestran esa navegación.
- Login y registro con campos etiquetados; ahora envían datos a rutas internas de Next y muestran errores de la API.
- Tablero conectado con carga, lista vacía, error y reintento; estados `pending`, `in_progress`, `in_review`, `completed` y `blocked`.
- Búsqueda y filtros a la izquierda en escritorio, y arriba del tablero en pantallas chicas.
- Detalle en `/tickets/:id`, creación en `/tickets/nuevo`, edición, cambio de estado, toma de tickets libres y eliminación administrativa con confirmación.
- Navegación por teclado con enlace para saltar al contenido y foco claramente visible.

La sesión JWT se guarda en una cookie `httpOnly`, `SameSite=Lax` y `Secure` en producción. El token no se expone al código del navegador ni se guarda en `localStorage`. Next consulta `/api/auth/me` con el token para validar la sesión y obtener solo el perfil del usuario actual. `/mi-tablero` y `/tickets/:id` requieren sesión válida; si está vencida redirige a login, y si la API está caída muestra un error sin redirigir en bucle. El botón «Salir» borra la cookie. Las mutaciones internas rechazan orígenes distintos al de la aplicación.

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
| `GET /api/auth/me` | Bearer JWT | `200`, perfil actual `{ id, name, email, role }`; `401` sin sesión válida. |
| `PATCH /api/users/:id/role` | `{ role: "admin" o "developer" }` | `200`, usuario público actualizado; solo administradores. |

Registro exige nombre, email válido y contraseña; duplicados responden `400`. Login inválido responde `401` sin distinguir email inexistente de contraseña incorrecta. `GET /api/auth/me` verifica el JWT y devuelve el perfil con el rol vigente. El cliente no decodifica el JWT ni usa el listado de usuarios para resolver la sesión.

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
- La creación valida la asignación en el servicio: un developer puede dejar sin asignar o asignarse a sí mismo; asignar a otro devuelve `403`. Admin conserva la asignación a otros usuarios.

## Alcance pendiente

Implementados: búsqueda por título/descripción, filtros combinables, limpieza de filtros, sugerencias copiables y regeneración explícita con confirmación. `/usuarios` lista usuarios autenticados; solo administradores ven el selector de roles y cada cambio exige confirmación. Los valores `completed` y `alert` se muestran tal como los entrega la API, sin recalcularlos. La edición no envía campos de sugerencias Git; cambiar el título las conserva. Los desarrolladores solo pueden elegir autoasignarse al crear y tomar tickets libres; los administradores pueden seleccionar otros usuarios. **Registro y login sí escriben/consultan datos reales** cuando los usás; no los pruebes sobre una base que quieras conservar sin revisar el entorno activo.

## Validación del bloque de tickets

Build verificado y prueba integrada Next → Express → PostgreSQL aprobada sobre DATABASE_URL_TEST aislada: registro, email duplicado, login, CRUD completo, permisos, asignación, completed/alert, conservación de sugerencias Git y logout. Se comprobaron respuestas 200, 201, 400, 401, 403 y 404. Solo se eliminaron los fixtures creados por la prueba, sin truncar tablas. Esta validación ejercita las rutas HTTP reales; no reemplaza una prueba visual de los formularios en el navegador.

Revisión visual en navegador: registro exitoso, login, creación/edición de ticket, conservación de sugerencias Git, selector de estado, ticket inexistente y logout comprobados. Vista móvil de 390 px sin desbordamiento horizontal; navegación Tab con foco visible. Se corrigió un falso error de conexión al limpiar el formulario después de registrar. La eliminación administrativa se validó por HTTP, no visualmente.

## Filtros y funciones complementarias

El tablero permite buscar por título y descripción y combinar estado, prioridad, tipo y responsable. «Mis tickets» significa asignados al usuario autenticado. Los filtros se aplican juntos al pulsar «Aplicar filtros» y se envían a la API; no se recalculan sus reglas en el navegador. «Limpiar filtros» restablece la consulta. La interfaz distingue una base sin tickets de una consulta sin resultados. Combinar «Mis tickets» y «Sin asignar» no devuelve resultados.

El detalle permite copiar rama y commit y regenerar las sugerencias explícitamente, con confirmación, sin cambiar título ni otros campos. El portapapeles necesita un contexto seguro (HTTPS o localhost); ante un bloqueo se informa que se puede copiar manualmente.

La prueba integrada aislada también verificó búsqueda por descripción combinada con estado/prioridad/tipo, filtros de responsable y propios, resultados vacíos, regeneración y cambio de rol permitido/rechazado. Typecheck y build aprobados. Revisión visual aprobada en escritorio y móvil (390 px, sin desbordamiento horizontal): filtros combinados, mensaje sin resultados, limpieza, listado de usuarios, cambio de rol con cuenta administrativa temporal y ausencia de selectores para desarrolladores. Los botones de copiar rama y commit se comprobaron contra el contenido real del portapapeles; la regeneración actualizó las sugerencias y mostró confirmación de éxito.
## Revisión final (16 de diciembre de 2026)

### Evidencia verificada

- `npm.cmd --prefix client run typecheck`, `npm.cmd --prefix client run build` y `npm.cmd --prefix api run build`: aprobados.
- Prueba integrada local `cd api` → `node tests/frontend-final-check.cjs`: registro/login y CRUD con admin/developer; errores 400/401/403/404; JSON malformado; filtros, roles y regeneración; cookie httpOnly/SameSite/Secure en producción; rechazo de otro origen y eliminación de cookie tras 401.
- Token vencido: las tres pantallas privadas redirigen al login; login responde normalmente, sin bucle. API caída: errores 503 en las rutas HTTP y mensaje claro en la pantalla privada, sin confundirlo con una sesión inválida.
- En navegador, dos envíos en el mismo instante producen una sola solicitud de login y una sola creación de ticket. Los controles se bloquean durante el envío; no es una garantía de idempotencia ante reintentos externos o fallos de red.
- Texto con etiquetas HTML se muestra literalmente en tablero y detalle, sin crear imágenes o scripts. No se usa `dangerouslySetInnerHTML`, `eval` ni almacenamiento local del JWT.
- Etiquetas en los campos, foco visible y enlace de salto al contenido; vistas de escritorio y móvil de 390 px sin desbordamiento en los escenarios probados. Es una revisión básica, no una certificación WCAG ni una prueba exhaustiva con lectores de pantalla.
- Git no incluye `.env`, tokens, `node_modules`, compilados, tests o AGENTS locales; los `.env.example` solo documentan configuración. No se revisó todo el historial Git.

Las pruebas integradas del cliente usan una API temporal conectada explícitamente a `DATABASE_URL_TEST`, verificando que el nombre termine en `_test` y sea distinto al de desarrollo. Esos scripts limpian solo sus propios datos. La suite de integración del backend es independiente y vacía sus tablas de prueba entre casos: ejecutala únicamente contra una base aislada y descartable. Los scripts de pruebas permanecen locales según el acuerdo del proyecto.

### Hallazgos y límites pendientes

1. **Permiso de asignación en creación (corregido):** el controlador pasa la identidad completa al servicio. Antes de persistir, el servicio rechaza asignación a terceros por developers con `403`; permite sin asignar/autoasignarse y asignación administrativa. Ocho casos de regresión de servicio y la prueba HTTP sobre la base aislada comprobaron la corrección.
2. **Dependencia crítica (corregida):** se actualizó puntualmente `cross-spawn` de 7.0.6 a 7.1.2, dentro de 7.x, con solo tres líneas actualizadas en el lockfile. `npm audit` ya informa cero críticas y cero altas en api; permanecen siete moderadas en el árbol de Sequelize/CLI, cuyas propuestas de corrección requieren cambios incompatibles y deben revisarse por separado. No se ejecutó `npm audit fix --force`. Client tenía cero vulnerabilidades en la auditoría de esta revisión.
3. **Sesión:** logout borra la cookie del navegador, pero no revoca un JWT previamente copiado; no hay refresh tokens. HTTPS es obligatorio en producción. La URL/origen debe configurarse correctamente detrás de un proxy; no se validó un despliegue público.
4. **Alcance:** sin prueba de carga, revisión histórica de secretos ni auditoría externa. No hay rate limiting dedicado ni CSP de producción definidos en este bloque. No declarar el proyecto «sin vulnerabilidades» con estos pendientes.

### Recorrido de uso

1. Iniciá API y client como se indica arriba y registrá una cuenta developer.
2. Ingresá, creá un ticket y comprobá su aparición en el tablero.
3. Abrí el detalle, editá el título y observá que rama/commit se conservan hasta regenerarlos explícitamente.
4. Tomá un ticket libre, cambiá su estado y probá filtros combinados; limpiá para volver al listado completo.
5. Copiá las sugerencias. Como administrador, revisá usuarios/roles y eliminá un ticket solo tras confirmar.
6. Cerrá sesión. Para repetir verificaciones que escriben datos, usá siempre el entorno de pruebas aislado.

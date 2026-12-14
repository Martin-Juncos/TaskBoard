import Link from "next/link";
import { TicketCard } from "../components/ticket-card";
import { HealthStatus } from "../components/health-status";

const columns = [
  {
    status: "pending",
    title: "Pendiente",
    tickets: [
      { title: "Preparar estructura inicial del proyecto", description: "Definir carpetas, dependencias y convenciones para empezar ordenados.", type: "Tarea", priority: "Media", dueDate: "18 dic", initials: "ML" },
      { title: "Diseñar pantalla de acceso", description: "Armar una primera propuesta simple para login y registro.", type: "Mejora", priority: "Baja", dueDate: "20 dic", initials: "AG" },
    ],
  },
  {
    status: "in_progress",
    title: "En progreso",
    tickets: [
      { title: "Crear endpoint de usuarios", description: "Implementar la consulta de usuarios con autenticación.", type: "Tarea", priority: "Alta", dueDate: "16 dic", initials: "JP" },
    ],
  },
  {
    status: "in_review",
    title: "En revisión",
    tickets: [
      { title: "Validar sugerencias de ramas", description: "Revisar los nombres sugeridos según el tipo y título del ticket.", type: "Mejora", priority: "Media", dueDate: "17 dic", initials: "LC" },
    ],
  },
  {
    status: "completed",
    title: "Completado",
    tickets: [
      { title: "Configurar conexión con PostgreSQL", description: "Verificar que la aplicación pueda conectarse a la base local.", type: "Tarea", priority: "Alta", dueDate: "12 dic", initials: "ML" },
    ],
  },
  {
    status: "blocked",
    title: "Bloqueado",
    tickets: [
      { title: "Definir acceso al entorno de pruebas", description: "Esperando la configuración de credenciales para continuar.", type: "Bug", priority: "Urgente", dueDate: "15 dic", initials: "AG" },
    ],
  },
] as const;

// Los tickets son ejemplos inventados para mostrar el tablero sin conectar la API.
export default function HomePage() {
  return (
    <main id="contenido" className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
      <HealthStatus />
      <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[var(--color-brand)]">Tu espacio de desarrollo</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Tablero de tickets</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--color-muted)] sm:text-base">Organizá tareas, errores y mejoras desde una vista clara de su progreso.</p>
        </div>
        <Link href="/registro" className="inline-flex w-fit items-center justify-center rounded-lg bg-[var(--color-brand)] px-4 py-3 text-sm font-semibold text-white no-underline hover:bg-[var(--color-brand-dark)]">Empezar a usar TaskBoard</Link>
      </section>

      <div className="mb-4 flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-900" role="note">
        <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-white font-bold">i</span>
        <p><strong>Vista de demostración:</strong> los tickets que ves son datos ficticios y no se guardan.</p>
      </div>

      <section aria-label="Tablero de tickets de ejemplo" className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {columns.map((column) => (
          <section key={column.status} aria-labelledby={`estado-${column.status}`} className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-slate-100/80 p-3">
            <div className="mb-3 flex items-center justify-between gap-2 px-1 py-1">
              <h2 id={`estado-${column.status}`} className="text-sm font-bold">{column.title}</h2>
              <span className="grid size-6 place-items-center rounded-full bg-white text-xs font-semibold text-[var(--color-muted)]">{column.tickets.length}</span>
            </div>
            <div className="space-y-3">
              {column.tickets.map((ticket) => <TicketCard key={ticket.title} {...ticket} />)}
            </div>
          </section>
        ))}
      </section>
    </main>
  );
}

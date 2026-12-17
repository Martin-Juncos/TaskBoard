"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { TicketSuggestions } from "./ticket-suggestions";
import type { SessionUser } from "../lib/session";
import { boardRequest, statuses, type Ticket } from "../lib/tickets";

// Comparte campos de creación y edición; omite sugerencias Git al editar para conservarlas.
export function TicketEditor({ id, user }: { id?: string; user: SessionUser }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [users, setUsers] = useState<SessionUser[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  async function load() {
    setError(""); setLoading(Boolean(id));
    try {
      if (id) setTicket(await boardRequest<Ticket>(`tickets/${id}`));
      if (user.role === "admin") setUsers(await boardRequest<SessionUser[]>("users"));
    } catch (error) { setError(error instanceof Error ? error.message : "No se pudo cargar el ticket."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, [id]); // La página cambia al navegar a otro ticket.
  const admin = user.role === "admin";
  const canEdit = !ticket || admin || ticket.createdById === user.id || ticket.assigneeId === user.id;
  const canStatus = !ticket || admin || ticket.assigneeId === user.id || ticket.assigneeId === null;
  async function action(path: string, method: string, body?: unknown) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true); setError("");
    try { await boardRequest(path, method, body); window.location.assign("/mi-tablero"); }
    catch (error) { setError(error instanceof Error ? error.message : "No se pudo guardar."); inFlight.current = false; setBusy(false); }
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {};
    for (const key of ["title", "description", "type", "priority", "dueDate"]) body[key] = fields.get(key);
    if (!id) body.status = fields.get("status");
    if (admin || !id) body.assigneeId = fields.get("assigneeId") ? Number(fields.get("assigneeId")) : null;
    // Las sugerencias solo se envían al crear si el usuario las personalizó.
    if (!id) for (const key of ["branchType", "branchName", "commitType", "commitScope", "commitDescription"]) if (fields.get(key)) body[key] = fields.get(key);
    void action(id ? `tickets/${id}` : "tickets", id ? "PUT" : "POST", body);
  }
  if (loading) return <main id="contenido" className="p-8" role="status">Cargando ticket…</main>;
  if (id && !ticket) return <main id="contenido" className="p-8"><h1>No se pudo abrir el ticket</h1><p role="alert">{error}</p><button onClick={load} className="underline">Reintentar</button> · <Link href="/mi-tablero">Volver al tablero</Link></main>;
  return <main id="contenido" className={`mx-auto px-5 ${id ? "max-w-3xl space-y-6 py-10" : "max-w-6xl space-y-4 py-5 sm:py-6"}`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-3xl font-bold">{ticket ? ticket.title : "Nuevo ticket"}</h1>
      <Link href="/mi-tablero" className="underline">Volver al tablero</Link>
    </div>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {ticket && <section className="space-y-3 rounded-xl bg-white p-4"><p>Completado: {ticket.completed ? "Sí" : "No"} · Alerta: {ticket.alert ? "Sí" : "No"}</p><p>Responsable: {ticket.assigneeId ?? "Sin asignar"}</p>
      {canStatus && <label className="block">Estado <select disabled={busy} value={ticket.status} onChange={e => void action(`tickets/${id}/status`, "PATCH", { status: e.target.value })} className="rounded border p-2">{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
      {!admin && ticket.assigneeId === null && <button disabled={busy} className="underline" onClick={() => void action(`tickets/${id}`, "PUT", { assigneeId: user.id })}>Tomar este ticket</button>}
    </section>}
    {ticket && <TicketSuggestions ticket={ticket} canRegenerate={canEdit} onUpdated={setTicket} />}
    {canEdit && <form onSubmit={save} className="rounded-xl bg-white p-4 sm:p-5"><fieldset disabled={busy} className="min-w-0 space-y-4">
      {/* En escritorio, el contenido y los datos del ticket quedan lado a lado al crearlo. */}
      <div className={`grid gap-4 ${id ? "" : "lg:grid-cols-2"}`}>
        <div className="min-w-0 space-y-3">
          <Field name="title" label="Título" value={ticket?.title} required maxLength={200} />
          <label className="block">Descripción<textarea name="description" rows={3} defaultValue={ticket?.description ?? ""} maxLength={10000} className="mt-1 block w-full rounded border p-2" /></label>
        </div>
        <div className="grid min-w-0 content-start gap-3 sm:grid-cols-2">
          <Choice name="type" label="Tipo" value={ticket?.type ?? "task"} options={['feature', 'bug', 'task']} />
          <Choice name="priority" label="Prioridad" value={ticket?.priority ?? "medium"} options={['low', 'medium', 'high', 'urgent']} />
          {!id && <Choice name="status" label="Estado inicial" value="pending" options={Object.keys(statuses)} />}
          <Field name="dueDate" label="Fecha límite" type="date" value={ticket?.dueDate} required />
          {(admin || !id) && <label className="block min-w-0">Responsable<select name="assigneeId" defaultValue={ticket?.assigneeId ?? ""} className="mt-1 block w-full min-w-0 rounded border p-2"><option value="">Sin asignar</option>{admin ? users.map(u => <option key={u.id} value={u.id}>{u.name}</option>) : <option value={user.id}>Asignarme a mí</option>}</select></label>}
        </div>
      </div>
      {!id && <details className="border-t border-slate-200 pt-3">
        <summary className="cursor-pointer">Personalizar sugerencias Git (opcional)</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Choice name="branchType" label="Tipo de rama" options={['', 'feature', 'bugfix', 'hotfix', 'release', 'chore']} />
          <Field name="branchName" label="Nombre de rama" maxLength={255} />
          <Choice name="commitType" label="Tipo de commit" options={['', 'feat', 'fix', 'docs', 'style', 'refactor', 'test', 'build', 'ci', 'perf', 'chore']} />
          <Field name="commitScope" label="Alcance del commit" maxLength={100} />
          <div className="sm:col-span-2"><Field name="commitDescription" label="Descripción del commit" maxLength={255} /></div>
        </div>
      </details>}
      {id && <p className="text-sm">Editar el título no modifica las sugerencias de rama y commit.</p>}
      <div className="flex flex-wrap justify-end gap-3">
        {admin && ticket && <button
          type="button"
          className="border-2 border-red-700 px-4 py-2 text-red-700 transition-colors enabled:hover:bg-red-50 disabled:opacity-50"
          onClick={() => { if (window.confirm(`¿Eliminar definitivamente el ticket «${ticket.title}»?`)) void action(`tickets/${id}`, "DELETE"); }}
        >Eliminar ticket</button>}
        <button type="submit" className="border-2 border-black bg-black px-4 py-2 text-white transition-colors enabled:hover:bg-[var(--color-brand-dark)] disabled:opacity-50">{busy ? "Guardando…" : "Guardar ticket"}</button>
      </div>
    </fieldset></form>}
  </main>;
}
// Campos etiquetados reutilizados sin ocultar las diferencias entre creación y edición.
function Field({ name, label, value, type = "text", required, maxLength }: { name: string; label: string; value?: string; type?: string; required?: boolean; maxLength?: number }) {
  return <label className="block">{label}<input name={name} type={type} defaultValue={value} required={required} maxLength={maxLength} className="mt-1 block w-full rounded border p-2" /></label>;
}
function Choice({ name, label, value, options }: { name: string; label: string; value?: string; options: string[] }) {
  return <label className="block">{label}<select name={name} defaultValue={value} className="mt-1 block w-full rounded border p-2">{options.map(o => <option key={o} value={o}>{o || "Automático"}</option>)}</select></label>;
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { boardRequest, statuses, type Ticket } from "../lib/tickets";

// Carga datos reales y ofrece estados explícitos sin convertir fallos de red en una lista vacía.
export function TicketBoard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function load() {
    setLoading(true); setError("");
    try { setTickets(await boardRequest<Ticket[]>("tickets")); }
    catch (error) { setError(error instanceof Error ? error.message : "Error al cargar tickets."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  return <main id="contenido" className="mx-auto max-w-7xl px-5 py-10">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-bold">Tablero de tickets</h1><Link className="rounded-lg bg-indigo-700 px-4 py-3 text-white" href="/tickets/nuevo">Nuevo ticket</Link></div>
    {loading ? <p role="status">Cargando tickets…</p> : error ? <div role="alert"><p>{error}</p><button onClick={load} className="mt-3 underline">Reintentar</button></div> : <>
      {tickets.length === 0 && <p className="mb-5">Todavía no hay tickets. Creá el primero.</p>}
      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-5">{Object.entries(statuses).map(([status, label]) => <section key={status} className="rounded-xl bg-slate-100 p-3" aria-label={label}><h2 className="mb-3 font-bold">{label}</h2><div className="space-y-3">{tickets.filter(t => t.status === status).map(ticket => <article key={ticket.id} className="rounded-xl border border-slate-200 bg-white p-4"><Link className="font-semibold underline" href={`/tickets/${ticket.id}`}>{ticket.title}</Link><p className="mt-2 text-sm">{ticket.priority} · {ticket.dueDate}</p><p className="mt-2 text-sm">{ticket.completed ? "Completado" : "Sin completar"}{ticket.alert && " · ¡Fecha vencida!"}</p></article>)}</div></section>)}</div>
    </>}
  </main>;
}

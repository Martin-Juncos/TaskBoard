"use client";
import Link from "next/link";
import { FiAlertCircle, FiCheckCircle, FiCircle, FiClock, FiEye, FiLock, FiPlus, FiRefreshCw } from "react-icons/fi";
import { TicketFilters } from "./ticket-filters";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { boardRequest, statuses, type Ticket } from "../lib/tickets";

const columns = Object.keys(statuses) as Ticket["status"][];
const statusIcons = { pending: FiCircle, in_progress: FiClock, in_review: FiEye, completed: FiCheckCircle, blocked: FiLock };

// Carga datos reales y ofrece estados explícitos sin convertir fallos de red en una lista vacía.
export function TicketBoard({ userId }: { userId: number }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [retry, setRetry] = useState(0);
  const [dragged, setDragged] = useState<Ticket | null>(null);
  const [target, setTarget] = useState<Ticket["status"] | null>(null);
  const [moving, setMoving] = useState(false);
  const moveInFlight = useRef(false);
  const [moveMessage, setMoveMessage] = useState("");
  const [moveError, setMoveError] = useState("");
  useEffect(() => {
    let ignore = false;
    setLoading(true); setError("");
    boardRequest<Ticket[]>(`tickets${query ? `?${query}` : ""}`).then(data => { if (!ignore) setTickets(data); })
      .catch(error => { if (!ignore) setError(error instanceof Error ? error.message : "No se pudieron cargar tickets."); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [query, retry]);

  function endDrag() {
    setDragged(null);
    setTarget(null);
  }

  function startDrag(event: DragEvent<HTMLElement>, ticket: Ticket) {
    if (ticket.assigneeId !== userId || moveInFlight.current) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(ticket.id));
    setDragged(ticket);
  }

  async function moveTicket(event: DragEvent<HTMLElement>, status: Ticket["status"]) {
    event.preventDefault();
    endDrag();
    if (!dragged || dragged.assigneeId !== userId || dragged.status === status || moveInFlight.current) return;
    if (event.dataTransfer.getData("text/plain") !== String(dragged.id)) return;

    moveInFlight.current = true;
    setMoving(true);
    setMoveMessage("");
    setMoveError("");
    try {
      await boardRequest<Ticket>(`tickets/${dragged.id}/status`, "PATCH", { status });
      // Volvé a consultar para respetar los filtros y los indicadores calculados por la API.
      setRetry(value => value + 1);
      setMoveMessage(`«${dragged.title}» pasó a ${statuses[status]}.`);
    } catch (error) {
      setMoveError(error instanceof Error ? error.message : "No se pudo mover el ticket.");
    } finally {
      moveInFlight.current = false;
      setMoving(false);
    }
  }

  return <main id="contenido" className="mx-auto max-w-[100rem] px-5 py-8 sm:px-8">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-space-mono)" }}>Tablero de tickets</h1><Link className="inline-flex items-center gap-2 border-2 border-black bg-black px-4 py-3 text-white" href="/tickets/nuevo"><FiPlus aria-hidden="true" />Nuevo ticket</Link></div>
    <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-4" aria-label="Búsqueda y filtros">
        <TicketFilters onApply={setQuery} />
      </aside>
      <section aria-label="Tablero de tickets" className="min-w-0">
        <p className="mb-3 text-sm text-slate-600">Arrastrá tus tickets asignados a otra columna o abrí el detalle para cambiar su estado.</p>
        <p role="status" className="text-sm text-slate-700">{moving ? "Guardando el cambio de estado…" : moveMessage}</p>
        {moveError && <p role="alert" className="mb-4 text-sm text-red-700">{moveError}</p>}
    {loading ? <p role="status">Cargando tickets…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => setRetry(value => value + 1)} className="mt-3 inline-flex items-center gap-2 underline"><FiRefreshCw aria-hidden="true" />Reintentar</button></div> : <>
      {tickets.length === 0 && <p className="mb-5">{query ? "No hay resultados para estos filtros. Probá cambiarlos o limpiarlos." : "Todavía no hay tickets. Creá el primero."}</p>}
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-5">
        {columns.map(status => (
          <section key={status} aria-label={statuses[status]}
            className={`min-h-24 border-2 border-black p-3 ${target === status ? "bg-[#e6e2cc] ring-2 ring-black" : "bg-[#eeecdf]"}`}
            onDragOver={event => {
              if (!dragged || dragged.status === status || moving) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              setTarget(status);
            }}
            onDragLeave={event => {
              if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
              setTarget(previous => previous === status ? null : previous);
            }}
            onDrop={event => { if (dragged) void moveTicket(event, status); }}
          >
            <h2 className="mb-3 flex items-center gap-2 font-bold">{(() => { const Icon = statusIcons[status]; return <Icon aria-hidden="true" className="shrink-0" />; })()}{statuses[status]}</h2>
            <div className="space-y-3">
              {tickets.filter(ticket => ticket.status === status).map(ticket => {
                const canDrag = ticket.assigneeId === userId && !moving;
                return (
                  <article key={ticket.id} draggable={canDrag}
                    onDragStart={event => startDrag(event, ticket)} onDragEnd={endDrag}
                    className={`border border-black bg-white p-4 ${canDrag ? "cursor-grab active:cursor-grabbing" : ""} ${dragged?.id === ticket.id ? "opacity-60" : ""}`}
                  >
                    <Link draggable={false} className="font-semibold underline" href={`/tickets/${ticket.id}`}>{ticket.title}</Link>
                    <p className="mt-2 text-sm">{ticket.priority} · {ticket.dueDate}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-sm">{ticket.completed ? <FiCheckCircle aria-hidden="true" className="text-green-700" /> : <FiCircle aria-hidden="true" className="text-slate-500" />}{ticket.completed ? "Completado" : "Sin completar"}{ticket.alert && <><FiAlertCircle aria-hidden="true" className="ml-2 text-red-700" />¡Fecha vencida!</>}</p>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
        </>}
      </section>
    </div>
  </main>;
}

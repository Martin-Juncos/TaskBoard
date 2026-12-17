"use client";
import { useRef, useState } from "react";
import { boardRequest, type Ticket } from "../lib/tickets";

// Copia solo al pedido del usuario y comunica errores del portapapeles sin ocultarlos.
export function TicketSuggestions({ ticket, canRegenerate, onUpdated }: { ticket: Ticket; canRegenerate: boolean; onUpdated: (ticket: Ticket) => void }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const commit = ticket.commitType && ticket.commitDescription ? `${ticket.commitType}${ticket.commitScope ? `(${ticket.commitScope})` : ""}: ${ticket.commitDescription}` : "";
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setMessage("Copiado al portapapeles."); }
    catch { setMessage("No se pudo copiar. Seleccioná el texto y copialo manualmente."); }
  }
  async function regenerate() {
    if (!window.confirm("¿Regenerar rama y commit a partir del título y tipo actuales? Se reemplazarán las sugerencias guardadas.")) return;
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true); setMessage("");
    try { onUpdated(await boardRequest<Ticket>(`tickets/${ticket.id}/regenerate-suggestions`, "POST")); setMessage("Sugerencias regeneradas."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo regenerar."); }
    finally { inFlight.current = false; setBusy(false); }
  }
  return <section className="space-y-3 break-words rounded-xl bg-white p-4" aria-label="Sugerencias Git">
    <p>Rama: <code>{ticket.branchName ?? "Sin sugerencia"}</code></p><button type="button" disabled={!ticket.branchName} onClick={() => void copy(ticket.branchName!)} className="underline disabled:opacity-50">Copiar rama</button>
    <p>Commit: <code>{commit || "Sin sugerencia"}</code></p><button type="button" disabled={!commit} onClick={() => void copy(commit)} className="underline disabled:opacity-50">Copiar commit</button>
    {canRegenerate && <button type="button" disabled={busy} onClick={regenerate} className="block rounded border p-2">{busy ? "Regenerando…" : "Regenerar sugerencias"}</button>}
    <p role="status">{message}</p>
  </section>;
}

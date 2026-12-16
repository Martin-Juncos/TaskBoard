"use client";
import { useEffect, useState, type FormEvent } from "react";
import type { SessionUser } from "../lib/session";
import { boardRequest, statuses } from "../lib/tickets";

// Envía los filtros juntos; la API los combina y resuelve la búsqueda, sin filtrar reglas en el cliente.
export function TicketFilters({ onApply }: { onApply: (query: string) => void }) {
  const [users, setUsers] = useState<SessionUser[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let ignore = false;
    boardRequest<SessionUser[]>("users").then(data => { if (!ignore) setUsers(data); }).catch(() => { if (!ignore) setError("No se pudo cargar el listado de responsables. Podés usar los demás filtros."); });
    return () => { ignore = true; };
  }, []);
  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) if (String(value).trim()) query.set(key, String(value).trim());
    onApply(query.toString());
  }
  return <form onSubmit={apply} className="mb-6 space-y-4 rounded-xl bg-white p-4" aria-label="Filtros de tickets">
    <label className="block">Buscar en título y descripción<input name="search" type="search" maxLength={200} className="mt-1 block w-full rounded border p-2" /></label>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label>Estado<select name="status" className="block w-full rounded border p-2"><option value="">Todos</option>{Object.entries(statuses).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Prioridad<select name="priority" className="block w-full rounded border p-2"><option value="">Todas</option>{['low','medium','high','urgent'].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Tipo<select name="type" className="block w-full rounded border p-2"><option value="">Todos</option>{['feature','bug','task'].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Responsable<select name="assigneeId" className="block w-full rounded border p-2"><option value="">Todos</option>{users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap gap-4"><label><input name="mine" value="true" type="checkbox" /> Mis tickets (asignados a mí)</label><label><input name="unassigned" value="true" type="checkbox" /> Sin asignar</label></div>
    <p className="text-sm text-slate-600">Los filtros se combinan. «Mis tickets» y «Sin asignar» juntos no devuelven resultados.</p>
    {error && <p role="status">{error}</p>}
    <div className="flex gap-4"><button className="rounded bg-indigo-700 px-4 py-2 text-white">Aplicar filtros</button><button type="reset" onClick={() => onApply("")} className="underline">Limpiar filtros</button></div>
  </form>;
}

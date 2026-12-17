"use client";
import { useEffect, useState, type FormEvent } from "react";
import { FiCheck, FiFilter, FiSearch, FiX } from "react-icons/fi";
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
  return <form onSubmit={apply} className="mb-6 space-y-4 border-2 border-[var(--color-border)] bg-white p-4 lg:mb-0 lg:space-y-3 lg:p-3 lg:text-sm" aria-label="Filtros de tickets">
    <label className="block">Buscar en título y descripción<span className="relative mt-1 block"><FiSearch aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input name="search" type="search" maxLength={200} className="block w-full rounded border py-2 pl-9 pr-3 lg:py-1.5" /></span></label>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:gap-2">
      <label>Estado<select name="status" className="block w-full rounded border p-2 lg:py-1.5"><option value="">Todos</option>{Object.entries(statuses).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Prioridad<select name="priority" className="block w-full rounded border p-2 lg:py-1.5"><option value="">Todas</option>{['low','medium','high','urgent'].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Tipo<select name="type" className="block w-full rounded border p-2 lg:py-1.5"><option value="">Todos</option>{['feature','bug','task'].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Responsable<select name="assigneeId" className="block w-full rounded border p-2 lg:py-1.5"><option value="">Todos</option>{users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap gap-4 lg:flex-col lg:gap-2"><label><input name="mine" value="true" type="checkbox" /> Mis tickets</label><label><input name="unassigned" value="true" type="checkbox" /> Sin asignar</label></div>
    <p className="text-sm text-slate-600 lg:text-xs">«Mis tickets» y «Sin asignar» no dan resultados si los combinás.</p>
    {error && <p role="status">{error}</p>}
    <div className="flex flex-wrap items-center gap-3 lg:grid lg:grid-cols-2 lg:gap-2"><button className="inline-flex items-center gap-2 border-2 border-black bg-black px-4 py-2 text-white lg:justify-center lg:gap-1 lg:px-1"><FiFilter aria-hidden="true" />Aplicar</button><button type="reset" onClick={() => onApply("")} className="inline-flex items-center gap-2 border-2 border-black bg-white px-3 py-2 lg:justify-center lg:gap-1 lg:px-1"><FiX aria-hidden="true" />Limpiar</button></div>
  </form>;
}

"use client";
import { useEffect, useRef, useState } from "react";
import type { SessionUser } from "../lib/session";
import { boardRequest } from "../lib/tickets";

// El listado es público para usuarios autenticados; solo el administrador ve cambios de rol.
export function UserList({ actor }: { actor: SessionUser }) {
  const [users, setUsers] = useState<SessionUser[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  async function load() {
    setLoading(true); setError("");
    try { setUsers(await boardRequest<SessionUser[]>("users")); }
    catch (error) { setError(error instanceof Error ? error.message : "No se pudieron cargar usuarios."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function changeRole(user: SessionUser, role: string) {
    if (role === user.role || !window.confirm(`¿Cambiar el rol de ${user.name} a ${role}?`)) return;
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true); setError("");
    try {
      const updated = await boardRequest<SessionUser>(`users/${user.id}/role`, "PATCH", { role });
      setUsers(current => current.map(item => item.id === updated.id ? updated : item));
      // Renueva la vista si el administrador cambia su propio rol.
      if (actor.id === updated.id) window.location.reload();
    } catch (error) { setError(error instanceof Error ? error.message : "No se pudo cambiar el rol."); }
    finally { inFlight.current = false; setBusy(false); }
  }
  return <main id="contenido" className="mx-auto max-w-4xl space-y-5 px-5 py-10"><h1 className="text-3xl font-bold">Usuarios</h1>
    {error && <div role="alert"><p>{error}</p><button className="underline" onClick={load}>Reintentar</button></div>}
    {loading ? <p role="status">Cargando usuarios…</p> : <ul className="space-y-3">{users.map(user => <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4"><div><p className="font-semibold">{user.name}</p><p className="break-all text-sm">{user.email}</p></div>{actor.role === "admin" ? <label>Rol de {user.name}<select disabled={busy} value={user.role} onChange={e => void changeRole(user, e.target.value)} className="ml-2 rounded border p-2"><option value="developer">developer</option><option value="admin">admin</option></select></label> : <span>{user.role}</span>}</li>)}</ul>}
    {!loading && !error && users.length === 0 && <p>No hay usuarios.</p>}
  </main>;
}

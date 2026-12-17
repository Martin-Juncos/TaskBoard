"use client";

import { useRef, useState } from "react";

// Cierra la sesión mediante Next y vuelve a la pantalla pública.
export function LogoutButton() {
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  return <><button type="button" disabled={busy} onClick={async () => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setError(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error();
      window.location.assign("/login");
    } catch {
      setError(true); inFlight.current = false; setBusy(false);
    }
  }} className="rounded-lg px-3 py-2 text-[var(--color-muted)] hover:bg-slate-50">Salir</button>{error && <span role="alert" className="text-xs text-red-700">No se pudo cerrar sesión.</span>}</>;
}

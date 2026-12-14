"use client";

import { useState } from "react";

// Cierra la sesión mediante Next y vuelve a la pantalla pública.
export function LogoutButton() {
  const [error, setError] = useState(false);
  return <><button type="button" onClick={async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error();
      window.location.assign("/login");
    } catch {
      setError(true);
    }
  }} className="rounded-lg px-3 py-2 text-[var(--color-muted)] hover:bg-slate-50">Salir</button>{error && <span role="alert" className="text-xs text-red-700">No se pudo cerrar sesión.</span>}</>;
}

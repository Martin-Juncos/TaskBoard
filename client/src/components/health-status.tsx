"use client";

import { useEffect, useState } from "react";

// Comprueba la API sin modificar datos y distingue una caída del backend del estado normal.
export function HealthStatus() {
  const [message, setMessage] = useState("Comprobando conexión con la API…");
  useEffect(() => {
    fetch("/api/health").then((response) => {
      setMessage(response.ok ? "API conectada" : "API sin conexión: iniciá el backend en el puerto configurado.");
    }).catch(() => setMessage("API sin conexión: no se pudo comprobar el backend."));
  }, []);
  return <p role="status" className="mb-4 text-sm text-[var(--color-muted)]">{message}</p>;
}

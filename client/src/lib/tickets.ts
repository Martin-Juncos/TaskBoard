// Contrato de presentación: completed y alert siempre llegan calculados desde la API.
export const statuses = { pending: "Pendiente", in_progress: "En progreso", in_review: "En revisión", completed: "Completado", blocked: "Bloqueado" };
export type Ticket = {
  id: number; title: string; description: string | null; type: string; priority: string;
  status: keyof typeof statuses; dueDate: string; createdById: number; assigneeId: number | null;
  branchType: string | null; branchName: string | null; commitType: string | null;
  commitScope: string | null; commitDescription: string | null; completed: boolean; alert: boolean;
};

// El navegador solo conoce rutas del mismo origen, no el JWT ni la URL interna de la API.
export async function boardRequest<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`/api/board/${path}`, { method, cache: "no-store", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json();
  if (response.status === 401) { window.location.assign("/login"); throw new Error("La sesión venció. Ingresá nuevamente."); }
  if (!response.ok) throw new Error(data.error?.message ?? "No se pudo completar la solicitud.");
  return data as T;
}

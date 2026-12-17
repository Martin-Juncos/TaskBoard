import { cookies } from "next/headers";
import { ApiError, apiRequest, errorResponse } from "../../../../lib/api-http";
import { sameOrigin, SESSION_COOKIE } from "../../../../lib/session";

type Context = { params: Promise<{ path?: string[] }> };

// Proxy limitado a tickets y usuarios: nunca acepta destinos arbitrarios ni expone el token.
async function handle(request: Request, context: Context) {
  const parts = (await context.params).path ?? [];
  const path = parts.join("/");
  const method = request.method;
  const allowed = (path === "tickets" && ["GET", "POST"].includes(method)) ||
    (/^tickets\/[1-9]\d*$/.test(path) && ["GET", "PUT", "DELETE"].includes(method)) ||
    (/^tickets\/[1-9]\d*\/status$/.test(path) && method === "PATCH") ||
    (/^tickets\/[1-9]\d*\/regenerate-suggestions$/.test(path) && method === "POST") ||
    (/^users\/[1-9]\d*\/role$/.test(path) && method === "PATCH") ||
    (path === "users" && method === "GET");
  if (!allowed) return Response.json({ error: { message: "Ruta no disponible." } }, { status: 404 });
  if (method !== "GET" && !sameOrigin(request)) return Response.json({ error: { message: "Origen no permitido." } }, { status: 403 });
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return errorResponse(new ApiError(401, "SIN_SESION", "Ingresá para continuar."));
  try {
    const body = ["POST", "PUT", "PATCH"].includes(method) && !path.endsWith("/regenerate-suggestions") ? JSON.stringify(await request.json()) : undefined;
    // Solo reenvía los filtros documentados; no admite destinos ni parámetros arbitrarios.
    const query = new URLSearchParams();
    if (path === "tickets" && method === "GET") {
      const incoming = new URL(request.url).searchParams;
      for (const key of ["search", "status", "priority", "type", "assigneeId", "mine", "unassigned"]) {
        const value = incoming.get(key);
        if (value !== null) query.set(key, value);
      }
    }
    return Response.json(await apiRequest(`/api/${path}${query.size ? `?${query}` : ""}`, { method, body, headers: { Authorization: `Bearer ${token}` } }), { status: method === "POST" && path === "tickets" ? 201 : 200, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const response = errorResponse(error);
    if (error instanceof ApiError && error.status === 401) (await cookies()).delete(SESSION_COOKIE);
    return response;
  }
}
export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };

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
    (path === "users" && method === "GET");
  if (!allowed) return Response.json({ error: { message: "Ruta no disponible." } }, { status: 404 });
  if (method !== "GET" && !sameOrigin(request)) return Response.json({ error: { message: "Origen no permitido." } }, { status: 403 });
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return errorResponse(new ApiError(401, "SIN_SESION", "Ingresá para continuar."));
  try {
    const body = ["POST", "PUT", "PATCH"].includes(method) ? JSON.stringify(await request.json()) : undefined;
    return Response.json(await apiRequest(`/api/${path}`, { method, body, headers: { Authorization: `Bearer ${token}` } }), { status: method === "POST" ? 201 : 200 });
  } catch (error) {
    const response = errorResponse(error);
    if (error instanceof ApiError && error.status === 401) (await cookies()).delete(SESSION_COOKIE);
    return response;
  }
}
export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
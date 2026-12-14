import { cookies } from "next/headers";
import { ApiError, apiRequest } from "./api-http";

export const SESSION_COOKIE = "taskboard_session";

export type SessionUser = { id: number; name: string; email: string; role: "admin" | "developer" };

// La API valida el JWT antes de que usemos su identificador para hallar al usuario actual.
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const users = await apiRequest<SessionUser[]>("/api/users", { headers: { Authorization: `Bearer ${token}` } });
    const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString()) as { sub?: unknown };
    const user = users.find((item) => String(item.id) === String(payload.sub));
    if (!user) throw new ApiError(401, "SESION_INVALIDA", "La sesión ya no es válida.");
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

// Rechaza solicitudes entre orígenes en las rutas que usan la cookie de sesión.
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return Boolean(origin && origin === new URL(request.url).origin);
}

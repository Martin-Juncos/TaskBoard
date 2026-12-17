import { cookies } from "next/headers";
import { ApiError, apiRequest } from "./api-http";

export const SESSION_COOKIE = "taskboard_session";

export type SessionUser = { id: number; name: string; email: string; role: "admin" | "developer" };

// La API valida el token y devuelve únicamente el perfil de la sesión actual.
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return await apiRequest<SessionUser>("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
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

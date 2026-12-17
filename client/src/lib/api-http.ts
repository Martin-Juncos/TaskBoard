export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

// La URL solo se usa en el servidor de Next: nunca se envía al navegador como secreto.
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = process.env.API_BASE_URL ?? "http://localhost:3000";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(new URL(path, base), {
      ...options,
      cache: "no-store",
      signal: controller.signal,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
    });
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const error = data && typeof data === "object" && "error" in data ? data.error : null;
      const detail = error && typeof error === "object" ? error as { code?: unknown; message?: unknown } : null;
      throw new ApiError(response.status, typeof detail?.code === "string" ? detail.code : "ERROR_API", typeof detail?.message === "string" ? detail.message : "No se pudo completar la solicitud.");
    }
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(503, "API_NO_DISPONIBLE", "No se pudo conectar con el backend. Verificá que esté encendido.");
  } finally {
    clearTimeout(timeout);
  }
}

export function errorResponse(error: unknown) {
  const detail = error instanceof ApiError ? error : error instanceof SyntaxError
    ? new ApiError(400, "JSON_INVALIDO", "El cuerpo de la solicitud debe ser JSON válido.")
    : new ApiError(500, "ERROR_INTERNO", "Ocurrió un error inesperado.");
  return Response.json({ error: { code: detail.code, message: detail.message } }, { status: detail.status, headers: { "Cache-Control": "no-store" } });
}

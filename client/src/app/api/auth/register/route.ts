import { apiRequest, errorResponse } from "../../../../lib/api-http";
import { sameOrigin } from "../../../../lib/session";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: { code: "ORIGEN_INVALIDO", message: "Origen no permitido." } }, { status: 403 });
  try {
    const body = await request.json();
    const user = await apiRequest("/api/auth/register", { method: "POST", body: JSON.stringify(body) });
    return Response.json(user, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}

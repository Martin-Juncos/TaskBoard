import { NextResponse } from "next/server";
import { apiRequest, errorResponse } from "../../../../lib/api-http";
import { sameOrigin, SESSION_COOKIE } from "../../../../lib/session";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: { code: "ORIGEN_INVALIDO", message: "Origen no permitido." } }, { status: 403 });
  try {
    const body = await request.json();
    const { token } = await apiRequest<{ token: string }>("/api/auth/login", { method: "POST", body: JSON.stringify(body) });
    const response = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
    // La cookie de sesión no es accesible desde JavaScript ni se expone en la respuesta.
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}

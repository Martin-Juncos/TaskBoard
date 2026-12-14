import { NextResponse } from "next/server";
import { sameOrigin, SESSION_COOKIE } from "../../../../lib/session";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: { code: "ORIGEN_INVALIDO", message: "Origen no permitido." } }, { status: 403 });
  const response = NextResponse.json({ success: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}

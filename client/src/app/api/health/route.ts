import { apiRequest, errorResponse } from "../../../lib/api-http";

export async function GET() {
  try {
    return Response.json(await apiRequest<{ status: string }>("/health"));
  } catch (error) {
    return errorResponse(error);
  }
}

import { NextResponse, type NextRequest } from "next/server";

/**
 * API independiente de QuéTalla. Solo expone /api/* (y /uploads/*), así que
 * el proxy únicamente añade CORS para los clientes Expo (web y nativo), que
 * envían la sesión en `Authorization: Bearer`.
 */
export const config = {
  matcher: ["/api/:path*"],
};

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "authorization,content-type,apikey,x-client-info",
  "Access-Control-Max-Age": "86400",
};

export async function proxy(request: NextRequest) {
  if (request.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
  }

  const response = NextResponse.next({ request });

  Object.entries(CORS_HEADERS).forEach(([clave, valor]) => {
    response.headers.set(clave, valor);
  });

  return response;
}

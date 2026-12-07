import { NextResponse } from "next/server";
import { buscarNegocios } from "@/server/services/businesses";

/**
 * Superficie HTTP pública del catálogo.
 * Reutilizable por una futura app móvil.
 *
 * GET /api/negocios?q=texto&limit=20
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const limit = Number(searchParams.get("limit") ?? 20);

  try {
    const negocios = await buscarNegocios(
      q,
      Number.isFinite(limit) ? limit : 20,
    );

    return NextResponse.json(
      { total: negocios.length, datos: negocios },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/negocios", error);

    return NextResponse.json(
      { error: "No se pudo obtener el listado de negocios." },
      { status: 500 },
    );
  }
}

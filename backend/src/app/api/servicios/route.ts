import { NextResponse } from "next/server";
import { consultaConReintento } from "@/server/database/client";
import { listarCatalogoServicios } from "@/server/repositories/services";

/** GET /api/servicios?q=texto&limit=40 · escaparate público para la app. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const limit = Number(searchParams.get("limit") ?? 40);

  try {
    const servicios = await consultaConReintento(() =>
      listarCatalogoServicios(q, Number.isFinite(limit) ? limit : 40),
    );

    return NextResponse.json(
      { total: servicios.length, datos: servicios },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/servicios", error);

    return NextResponse.json(
      { error: "No se pudo obtener el catálogo de servicios." },
      { status: 500 },
    );
  }
}
import { NextResponse } from "next/server";
import { listarEventosPublicos } from "@/server/services/events";

/** GET /api/eventos · eventos próximos para la app móvil. */
export async function GET() {
  try {
    const eventos = await listarEventosPublicos();

    return NextResponse.json(
      { total: eventos.length, datos: eventos },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/eventos", error);

    return NextResponse.json(
      { error: "No se pudo obtener el listado de eventos." },
      { status: 500 },
    );
  }
}

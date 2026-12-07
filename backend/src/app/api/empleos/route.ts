import { NextResponse } from "next/server";
import { listarEmpleosPublicos } from "@/server/services/jobs";

/** GET /api/empleos · ofertas abiertas para la app móvil. */
export async function GET() {
  try {
    const empleos = await listarEmpleosPublicos();

    return NextResponse.json(
      { total: empleos.length, datos: empleos },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/empleos", error);

    return NextResponse.json(
      { error: "No se pudo obtener el listado de empleos." },
      { status: 500 },
    );
  }
}
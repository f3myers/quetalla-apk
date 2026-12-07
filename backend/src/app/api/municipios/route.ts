import { NextResponse } from "next/server";
import { consultaConReintento } from "@/server/database/client";
import { listarMunicipios } from "@/server/repositories/catalogs";

/** GET /api/municipios · catálogo público para altas y filtros de la app. */
export async function GET() {
  try {
    const municipios = await consultaConReintento(() => listarMunicipios());

    return NextResponse.json(
      { total: municipios.length, datos: municipios },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/municipios", error);

    return NextResponse.json(
      { error: "No se pudo obtener el listado de municipios." },
      { status: 500 },
    );
  }
}
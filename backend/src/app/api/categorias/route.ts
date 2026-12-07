import { NextResponse } from "next/server";
import {
  getCategorias,
  getCategoriasPrincipales,
} from "@/server/services/categories";

/** GET /api/categorias?principales=1 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const soloPrincipales = searchParams.get("principales") === "1";

  try {
    const categorias = soloPrincipales
      ? await getCategoriasPrincipales()
      : await getCategorias();

    return NextResponse.json(
      { total: categorias.length, datos: categorias },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/categorias", error);

    return NextResponse.json(
      { error: "No se pudieron obtener las categorías." },
      { status: 500 },
    );
  }
}

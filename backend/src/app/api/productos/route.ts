import { NextResponse } from "next/server";
import { consultaConReintento } from "@/server/database/client";
import { listarCatalogoProductos } from "@/server/repositories/products";

/** GET /api/productos?q=texto&limit=40 · escaparate público para la app. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const limit = Number(searchParams.get("limit") ?? 40);

  try {
    const productos = await consultaConReintento(() =>
      listarCatalogoProductos(q, Number.isFinite(limit) ? limit : 40),
    );

    return NextResponse.json(
      { total: productos.length, datos: productos },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/productos", error);

    return NextResponse.json(
      { error: "No se pudo obtener el catálogo de productos." },
      { status: 500 },
    );
  }
}
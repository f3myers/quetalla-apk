import { NextResponse } from "next/server";
import { consultaConReintento } from "@/server/database/client";
import { listarProductosPublicos } from "@/server/repositories/products";
import { findResenasDeNegocio } from "@/server/repositories/reviews";
import { listarServiciosPublicos } from "@/server/repositories/services";
import { getNegocioBySlug } from "@/server/services/businesses";
import { resumirResenas } from "@/shared/types/review";

/**
 * GET /api/negocios/:slug/detalle
 *
 * Ficha pública completa en una sola petición: la consume la app móvil para
 * abrir un negocio sin encadenar cuatro llamadas. Devuelve el mismo negocio
 * que `/api/negocios/:slug`, sus productos, sus servicios disponibles y las
 * reseñas con su resumen ya calculado.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try {
    const negocio = await getNegocioBySlug(slug);

    if (!negocio) {
      return NextResponse.json(
        { error: "Negocio no encontrado." },
        { status: 404 },
      );
    }

    const [productos, servicios, resenas] = await Promise.all([
      consultaConReintento(() => listarProductosPublicos(slug)),
      consultaConReintento(() => listarServiciosPublicos(slug)),
      consultaConReintento(() => findResenasDeNegocio(slug)),
    ]);

    return NextResponse.json(
      { negocio, productos, servicios, resenas, resumen: resumirResenas(resenas) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(`GET /api/negocios/${slug}/detalle`, error);

    return NextResponse.json(
      { error: "No se pudo obtener el detalle del negocio." },
      { status: 500 },
    );
  }
}

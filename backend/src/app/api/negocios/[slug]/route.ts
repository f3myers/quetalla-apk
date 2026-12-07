import { NextResponse } from "next/server";
import { getNegocioBySlug } from "@/server/services/businesses";

/** GET /api/negocios/:slug */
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

    return NextResponse.json(negocio, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(`GET /api/negocios/${slug}`, error);

    return NextResponse.json(
      { error: "No se pudo obtener el negocio." },
      { status: 500 },
    );
  }
}

import { apiGet } from "./client";
import type { Negocio } from "@/types/business";
import type { Categoria } from "@/types/category";
import type { EstadoProducto } from "@/types/product";
import type { ResenaPublica, ResumenResenas } from "@/types/review";

export type ProductoApi = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  descuento: number | null;
  estado: EstadoProducto;
  imagen: string | null;
  categoriaId: string;
  categoria: string;
  monedaId: string;
  moneda: string;
};

export type ServicioApi = {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: number | null;
  moneda: string;
  duracionMinutos: number | null;
  descuento: number | null;
  destacado: boolean;
  categoria: string;
};

export type DetalleNegocio = {
  negocio: Negocio;
  productos: ProductoApi[];
  servicios: ServicioApi[];
  resenas: ResenaPublica[];
  resumen: ResumenResenas;
};

type Lista<T> = { total: number; datos: T[] };

/** GET /api/negocios */
export async function getNegocios(opciones?: {
  q?: string;
  limit?: number;
  signal?: AbortSignal;
}): Promise<Negocio[]> {
  const { datos } = await apiGet<Lista<Negocio>>(
    "/api/negocios",
    { q: opciones?.q, limit: opciones?.limit ?? 60 },
    { signal: opciones?.signal },
  );

  return datos;
}

/** GET /api/categorias?principales=1 */
export async function getCategoriasPrincipales(
  signal?: AbortSignal,
): Promise<Categoria[]> {
  const { datos } = await apiGet<Lista<Categoria>>(
    "/api/categorias",
    { principales: 1 },
    { signal },
  );

  return datos;
}

/** GET /api/negocios/:slug/detalle */
export function getDetalleNegocio(
  slug: string,
  signal?: AbortSignal,
): Promise<DetalleNegocio> {
  return apiGet<DetalleNegocio>(
    `/api/negocios/${encodeURIComponent(slug)}/detalle`,
    undefined,
    { signal },
  );
}

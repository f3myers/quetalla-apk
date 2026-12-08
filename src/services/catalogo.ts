import { apiGet } from "@/services/api";
import { imagenUrl } from "@/config/env";
import type { EmpleoMock } from "@/data/jobs";
import type { EventItem } from "@/data/events";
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

export type ProductoCatalogo = ProductoApi & {
  slug: string;
  negocio: string;
  negocioSlug: string;
  ubicacion: string;
  destacado: boolean;
  /** Fecha de alta, para ordenar por recientes. */
  creadoEn?: string;
};

export type ServicioCatalogo = ServicioApi & {
  negocio: string;
  negocioSlug: string;
  ubicacion: string;
  /** Fecha de publicación, para ordenar por recientes. */
  creadoEn?: string;
};

/** GET /api/productos · escaparate de todos los negocios activos. */
export async function getCatalogoProductos(opciones?: {
  q?: string;
  limit?: number;
  signal?: AbortSignal;
}): Promise<ProductoCatalogo[]> {
  const { datos } = await apiGet<Lista<ProductoCatalogo>>(
    "/api/productos",
    { q: opciones?.q, limit: opciones?.limit ?? 40 },
    { signal: opciones?.signal },
  );

  return datos;
}

/** GET /api/servicios · escaparate de servicios disponibles. */
export async function getCatalogoServicios(opciones?: {
  q?: string;
  limit?: number;
  signal?: AbortSignal;
}): Promise<ServicioCatalogo[]> {
  const { datos } = await apiGet<Lista<ServicioCatalogo>>(
    "/api/servicios",
    { q: opciones?.q, limit: opciones?.limit ?? 40 },
    { signal: opciones?.signal },
  );

  return datos;
}

/** GET /api/empleos · ofertas abiertas (adaptadas a la tarjeta móvil). */
export async function getEmpleos(
  signal?: AbortSignal,
): Promise<EmpleoMock[]> {
  const { datos } = await apiGet<Lista<EmpleoMock>>("/api/empleos", undefined, {
    signal,
  });

  return datos;
}

/** GET /api/eventos · próximos eventos en formato de tarjeta móvil. */
export async function getEventos(signal?: AbortSignal): Promise<EventItem[]> {
  const { datos } = await apiGet<Lista<EventItem>>("/api/eventos", undefined, {
    signal,
  });

  return datos.map((evento) => ({
    ...evento,
    image: imagenUrl(evento.image) ?? undefined,
  }));
}


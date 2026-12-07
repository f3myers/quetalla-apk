import type { EventItem } from "@/data/events";
import { consultaConReintento } from "@/server/database/client";
import { listarEventosPublicos as listarEventos } from "@/server/repositories/events";

/** Eventos próximos que se muestran en Explorar. */
export async function listarEventosPublicos(): Promise<EventItem[]> {
  const filas = await consultaConReintento(() => listarEventos());

  return filas.map((fila) => ({
    id: fila.id,
    title: fila.titulo,
    description: fila.descripcion,
    image: fila.imagen ?? undefined,
    date: fila.fecha,
    time: fila.hora ?? undefined,
    location: fila.ubicacion,
    price: fila.precio ?? 0,
    descuento: fila.descuento ?? undefined,
    currency: fila.moneda,
    destacado: fila.destacado,
    // La píldora de la tarjeta muestra de qué negocio es el evento.
    category: fila.negocio,
  }));
}

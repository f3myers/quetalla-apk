import { ApiError } from "@/server/http";
import {
  actualizarEvento,
  crearEvento,
  eliminarEvento,
  listarEventosDeUsuario,
  type DatosEvento,
  type EventoPropio,
} from "@/server/repositories/events-owner";
import { falloTexto, falloImagenProducto } from "@/shared/lib/validation";
import { verificarLimitePlan } from "@/server/services/plan-limits";
import type { UsuarioSesion } from "@/shared/types/roles";

const DESCRIPCION_MAXIMA = 2000;

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

function limpiarEvento(datos: Record<string, unknown>): DatosEvento {
  const negocioId = texto(datos.negocioId);
  const titulo = texto(datos.titulo);
  const descripcion = texto(datos.descripcion);
  const fecha = texto(datos.fecha);
  const hora = texto(datos.hora);
  const ubicacion = texto(datos.ubicacion);
  const monedaId = texto(datos.monedaId);
  const imagen = texto(datos.imagen);

  const bruto = texto(datos.precio).replace(",", ".");
  const precio = bruto ? Number(bruto) : null;
  const descuentoBruto = texto(datos.descuento);
  const descuento = descuentoBruto ? Number(descuentoBruto) : null;

  const error = [
    negocioId ? null : "Elige el negocio que organiza el evento.",
    falloTexto(titulo, "El título", 3, 150),
    falloTexto(descripcion, "La descripción", 20, DESCRIPCION_MAXIMA),
    falloTexto(ubicacion, "La ubicación", 5, 500),
    /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? null : "Elige la fecha del evento.",
    !hora || /^\d{2}:\d{2}$/.test(hora) ? null : "La hora no es válida.",
    monedaId ? null : "Elige la moneda.",
    precio === null || (Number.isFinite(precio) && precio >= 0)
      ? null
      : "El precio no puede ser negativo.",
    descuento !== null &&
    (!Number.isInteger(descuento) || descuento < 0 || descuento > 100)
      ? "El descuento de la oferta tiene que estar entre 0 y 100."
      : null,
    imagen ? falloImagenProducto(imagen, "La portada del evento") : null,
  ].find(Boolean);

  if (error) {
    throw new ApiError(400, "datos_invalidos", error);
  }

  return {
    negocioId,
    titulo,
    descripcion,
    fecha,
    hora: hora || null,
    ubicacion,
    precio: precio === null ? null : Math.round(precio * 100) / 100,
    descuento,
    monedaId,
    imagen: imagen || null,
  };
}

function errorDeReferencia(fallo: unknown): ApiError | null {
  return (fallo as { code?: string } | null)?.code === "23503"
    ? new ApiError(400, "datos_invalidos", "La moneda elegida no existe.")
    : null;
}

const SIN_NEGOCIO = new ApiError(
  404,
  "negocio_no_encontrado",
  "Ese negocio no existe, ya estaba eliminado o no es tuyo.",
);

const SIN_EVENTO = new ApiError(
  404,
  "evento_no_encontrado",
  "Ese evento no existe o no es tuyo.",
);

export async function listarMisEventos(
  usuarioId: string,
): Promise<EventoPropio[]> {
  return listarEventosDeUsuario(usuarioId);
}

export async function crearMiEvento(
  usuario: UsuarioSesion,
  datos: Record<string, unknown>,
): Promise<EventoPropio> {
  const limpios = limpiarEvento(datos);

  // Los eventos se cuentan por mes en toda la cuenta.
  await verificarLimitePlan(usuario.id, "eventos");

  let evento: EventoPropio | null;

  try {
    evento = await crearEvento(usuario.id, limpios);
  } catch (fallo) {
    throw errorDeReferencia(fallo) ?? fallo;
  }

  if (!evento) throw SIN_NEGOCIO;

  return evento;
}

export async function actualizarMiEvento(
  usuario: UsuarioSesion,
  eventoId: string,
  datos: Record<string, unknown>,
): Promise<EventoPropio> {
  const limpios = limpiarEvento(datos);

  let evento: EventoPropio | null;

  try {
    evento = await actualizarEvento(usuario.id, eventoId, limpios);
  } catch (fallo) {
    throw errorDeReferencia(fallo) ?? fallo;
  }

  if (!evento) throw SIN_EVENTO;

  return evento;
}

export async function eliminarMiEvento(
  usuario: UsuarioSesion,
  eventoId: string,
): Promise<void> {
  const eliminado = await eliminarEvento(usuario.id, eventoId);

  if (!eliminado) throw SIN_EVENTO;
}

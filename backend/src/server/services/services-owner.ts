import { ApiError } from "@/server/http";
import {
  actualizarServicio,
  cambiarDisponibleServicio,
  crearServicio,
  eliminarServicio,
  listarServiciosDeNegocio,
  listarServiciosDeUsuario,
  type DatosServicio,
  type ServicioPropio,
} from "@/server/repositories/services";
import { falloTexto } from "@/shared/lib/validation";
import type { UsuarioSesion } from "@/shared/types/roles";

const NOMBRE_MAXIMO = 120;
const DESCRIPCION_MAXIMA = 255;
const PRECIO_MAXIMO = 99_999_999;
const DURACION_MAXIMA = 10_080;

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

function numero(valor: unknown): number | null {
  const limpio = texto(valor).replace(",", ".");
  if (!limpio) return null;

  const cifra = Number(limpio);
  return Number.isFinite(cifra) ? cifra : Number.NaN;
}

function entero(valor: unknown): number | null {
  const cifra = numero(valor);
  return cifra === null ? null : Math.round(cifra);
}

function limpiarServicio(datos: Record<string, unknown>): DatosServicio {
  const nombre = texto(datos.nombre);
  const descripcion = texto(datos.descripcion);
  const categoriaId = texto(datos.categoriaId);
  const monedaId = texto(datos.monedaId);
  const precio = numero(datos.precio);
  const duracionMinutos = entero(datos.duracionMinutos);
  const descuento = entero(datos.descuento);

  const error = [
    falloTexto(nombre, "El nombre del servicio", 3, NOMBRE_MAXIMO),
    descripcion ? falloTexto(descripcion, "La descripción", 10, DESCRIPCION_MAXIMA) : null,
    categoriaId ? null : "Elige una categoría.",
    monedaId ? null : "Elige la moneda.",
    precio === null || (Number.isFinite(precio) && precio >= 0 && precio <= PRECIO_MAXIMO)
      ? null
      : "El precio no es válido.",
    duracionMinutos === null ||
    (Number.isInteger(duracionMinutos) && duracionMinutos > 0 && duracionMinutos <= DURACION_MAXIMA)
      ? null
      : "La duración debe ser un número de minutos mayor que cero.",
    descuento === null ||
    (Number.isInteger(descuento) && descuento >= 0 && descuento <= 100)
      ? null
      : "El descuento tiene que estar entre 0 y 100.",
  ].find(Boolean);

  if (error) {
    throw new ApiError(400, "datos_invalidos", error);
  }

  return {
    nombre,
    descripcion: descripcion || null,
    precio: precio === null ? null : Math.round(precio * 100) / 100,
    monedaId,
    duracionMinutos,
    descuento,
    destacado: Boolean(datos.destacado),
    disponible: datos.disponible === undefined ? true : Boolean(datos.disponible),
    categoriaId,
  };
}

function errorDeReferencia(fallo: unknown): ApiError | null {
  return (fallo as { code?: string } | null)?.code === "23503"
    ? new ApiError(400, "datos_invalidos", "La categoría o la moneda no existen.")
    : null;
}

const SIN_SERVICIO = new ApiError(
  404,
  "servicio_no_encontrado",
  "Ese servicio no existe o no es tuyo.",
);

export async function listarMisServicios(
  usuarioId: string,
  negocioId: string,
): Promise<ServicioPropio[]> {
  return listarServiciosDeNegocio(usuarioId, negocioId);
}

/** Todos los servicios del empresario, para la pestaña del panel. */
export async function listarTodosMisServicios(
  usuarioId: string,
): Promise<ServicioPropio[]> {
  return listarServiciosDeUsuario(usuarioId);
}

export async function crearMiServicio(
  usuario: UsuarioSesion,
  negocioId: string,
  datos: Record<string, unknown>,
): Promise<ServicioPropio> {
  const limpios = limpiarServicio(datos);

  let servicio: ServicioPropio | null;

  try {
    servicio = await crearServicio(usuario.id, negocioId, limpios);
  } catch (fallo) {
    throw errorDeReferencia(fallo) ?? fallo;
  }

  if (!servicio) {
    throw new ApiError(
      404,
      "negocio_no_encontrado",
      "Ese negocio no existe, ya estaba eliminado o no es tuyo.",
    );
  }

  return servicio;
}

export async function actualizarMiServicio(
  usuario: UsuarioSesion,
  servicioId: string,
  datos: Record<string, unknown>,
): Promise<ServicioPropio> {
  const limpios = limpiarServicio(datos);

  let servicio: ServicioPropio | null;

  try {
    servicio = await actualizarServicio(usuario.id, servicioId, limpios);
  } catch (fallo) {
    throw errorDeReferencia(fallo) ?? fallo;
  }

  if (!servicio) throw SIN_SERVICIO;

  return servicio;
}

export async function cambiarDisponibleMiServicio(
  usuario: UsuarioSesion,
  servicioId: string,
  disponible: unknown,
): Promise<boolean> {
  if (typeof disponible !== "boolean") {
    throw new ApiError(400, "datos_invalidos", "Indica si el servicio sigue disponible.");
  }

  const actualizado = await cambiarDisponibleServicio(
    usuario.id,
    servicioId,
    disponible,
  );

  if (!actualizado) throw SIN_SERVICIO;

  return disponible;
}

export async function eliminarMiServicio(
  usuario: UsuarioSesion,
  servicioId: string,
): Promise<void> {
  const eliminado = await eliminarServicio(usuario.id, servicioId);

  if (!eliminado) throw SIN_SERVICIO;
}

import { ApiError } from "@/server/http";
import {
  actualizarProducto,
  actualizarEstadoProducto,
  crearProducto,
  eliminarProducto,
  listarProductosDeNegocio,
  type DatosProducto,
  type Producto,
} from "@/server/repositories/products";
import {
  esEstadoProducto,
  type EstadoProducto,
} from "@/shared/types/product";
import { falloImagenProducto, falloTexto } from "@/shared/lib/validation";
import { verificarLimitePlan } from "@/server/services/plan-limits";
import type { UsuarioSesion } from "@/shared/types/roles";

const NOMBRE_MAXIMO = 140;
const DESCRIPCION_MAXIMA = 1500;
const PRECIO_MAXIMO = 99_999_999;

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

/** Mismas reglas para publicar y para editar: un producto es lo mismo en ambos casos. */
function limpiarProducto(datos: Record<string, unknown>): DatosProducto {
  const nombre = texto(datos.nombre);
  const descripcion = texto(datos.descripcion);
  const categoriaId = texto(datos.categoriaId);
  const monedaId = texto(datos.monedaId);
  const estado = String(datos.estado ?? "disponible");
  const imagen = texto(datos.imagen);
  const precio = Number(texto(datos.precio).replace(",", "."));
  const descuentoBruto = texto(datos.descuento);
  const descuento = descuentoBruto ? Number(descuentoBruto) : null;

  const error = [
    falloTexto(nombre, "El nombre del producto", 3, NOMBRE_MAXIMO),
    falloTexto(descripcion, "La descripción", 10, DESCRIPCION_MAXIMA),
    !Number.isFinite(precio) || precio < 0 || precio > PRECIO_MAXIMO
      ? "El precio no es válido."
      : null,
    descuento !== null &&
    (!Number.isInteger(descuento) || descuento < 0 || descuento > 100)
      ? "El descuento de la oferta tiene que estar entre 0 y 100."
      : null,
    categoriaId ? null : "Elige una categoría.",
    monedaId ? null : "Elige una moneda.",
    esEstadoProducto(estado)
      ? null
      : "Elige si está disponible, es por encargo o está agotado.",
    imagen ? falloImagenProducto(imagen, "La imagen del producto") : null,
  ].find(Boolean);

  if (error) {
    throw new ApiError(400, "datos_invalidos", error);
  }

  return {
    nombre,
    descripcion,
    precio: Math.round(precio * 100) / 100,
    descuento,
    categoriaId,
    monedaId,
    estado: estado as EstadoProducto,
    imagen: imagen || null,
  };
}

/** La categoría o la moneda pueden dejar de existir entre que se cargan y se guardan. */
function errorDeReferencia(fallo: unknown): ApiError | null {
  return (fallo as { code?: string } | null)?.code === "23503"
    ? new ApiError(400, "datos_invalidos", "La categoría o la moneda no existen.")
    : null;
}

export async function listarMisProductos(
  usuarioId: string,
  negocioId: string,
): Promise<Producto[]> {
  return listarProductosDeNegocio(usuarioId, negocioId);
}

export async function crearMiProducto(
  usuario: UsuarioSesion,
  negocioId: string,
  datos: Record<string, unknown>,
): Promise<Producto> {
  const limpios = limpiarProducto(datos);

  // El tope de productos se cuenta por negocio.
  await verificarLimitePlan(usuario.id, "productos", negocioId);

  let producto: Producto | null;

  try {
    producto = await crearProducto(usuario.id, negocioId, limpios);
  } catch (fallo) {
    throw errorDeReferencia(fallo) ?? fallo;
  }

  if (!producto) {
    throw new ApiError(
      404,
      "negocio_no_encontrado",
      "Ese negocio no existe, ya estaba eliminado o no es tuyo.",
    );
  }

  return producto;
}

export async function actualizarMiProducto(
  usuario: UsuarioSesion,
  productoId: string,
  datos: Record<string, unknown>,
): Promise<Producto> {
  const limpios = limpiarProducto(datos);

  let producto: Producto | null;

  try {
    producto = await actualizarProducto(usuario.id, productoId, limpios);
  } catch (fallo) {
    throw errorDeReferencia(fallo) ?? fallo;
  }

  if (!producto) {
    throw new ApiError(404, "producto_no_encontrado", "Ese producto no existe o no es tuyo.");
  }

  return producto;
}

export async function cambiarEstadoMiProducto(
  usuario: UsuarioSesion,
  productoId: string,
  estado: unknown,
): Promise<EstadoProducto> {
  if (!esEstadoProducto(estado)) {
    throw new ApiError(
      400,
      "datos_invalidos",
      "Elige si está disponible, es por encargo o está agotado.",
    );
  }

  const actualizado = await actualizarEstadoProducto(usuario.id, productoId, estado);

  if (!actualizado) {
    throw new ApiError(404, "producto_no_encontrado", "Ese producto no existe o no es tuyo.");
  }

  return estado;
}

export async function eliminarMiProducto(
  usuario: UsuarioSesion,
  productoId: string,
): Promise<void> {
  let eliminado: boolean;

  try {
    eliminado = await eliminarProducto(usuario.id, productoId);
  } catch (fallo) {
    if ((fallo as { code?: string } | null)?.code === "23503") {
      throw new ApiError(
        409,
        "producto_con_pedidos",
        "Ese producto ya tiene pedidos y no se puede borrar. Márcalo como agotado.",
      );
    }
    throw fallo;
  }

  if (!eliminado) {
    throw new ApiError(404, "producto_no_encontrado", "Ese producto no existe o no es tuyo.");
  }
}

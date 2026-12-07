/**
 * Reglas de validación compartidas por el servidor y los formularios.
 *
 * Los límites y patrones reflejan las columnas y los `check` de
 * `db/migrations`: si cambias uno allí, cámbialo aquí. Cada función devuelve
 * el mensaje de error o `null`, para poder pintarlo junto al campo.
 */

export const LIMITES = {
  nombreUsuario: 120,
  telefonoUsuario: 30,
  correo: 255,
  nombreNegocio: 150,
  descripcionCorta: 200,
  descripcionNegocio: 4000,
  direccionNegocio: 255,
  telefonoNegocio: 40,
  correoNegocio: 120,
  enlaceSocial: 50,
  sitioWeb: 255,
  direccionEntrega: 255,
  referencia: 255,
  observaciones: 1000,
  avatar: 500,
  imagenProducto: 500,
  cantidadMaxima: 99,
  motivoMinimo: 5,
  telefonoMinimo: 8,
  nombreMinimo: 3,
  direccionMinima: 10,
  referenciaMinima: 3,
} as const;

export const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Mismo patrón que `usuario_telefono_check` y `negocio_telefono_check`. */
export const PATRON_TELEFONO = /^[0-9+\- ]+$/;

export function falloNombre(valor: string, etiqueta = "El nombre"): string | null {
  const limpio = valor.trim();

  if (limpio.length < LIMITES.nombreMinimo) {
    return `${etiqueta} necesita al menos ${LIMITES.nombreMinimo} caracteres.`;
  }

  if (limpio.length > LIMITES.nombreUsuario) {
    return `${etiqueta} no puede pasar de ${LIMITES.nombreUsuario} caracteres.`;
  }

  return null;
}

export function falloCorreo(
  valor: string,
  etiqueta = "El correo",
  maximo: number = LIMITES.correo,
): string | null {
  const limpio = valor.trim();

  if (!limpio) return `${etiqueta} es obligatorio.`;
  if (!PATRON_CORREO.test(limpio)) return `${etiqueta} no parece válido.`;
  if (limpio.length > maximo) return `${etiqueta} no puede pasar de ${maximo} caracteres.`;

  return null;
}

export function falloTelefono(
  valor: string,
  etiqueta = "El teléfono",
  maximo: number = LIMITES.telefonoNegocio,
): string | null {
  const limpio = valor.trim();

  if (!limpio) return `${etiqueta} es obligatorio.`;
  if (!PATRON_TELEFONO.test(limpio)) {
    return `${etiqueta} solo admite números, espacios, «+» y «-».`;
  }
  if (limpio.length < LIMITES.telefonoMinimo) {
    return `${etiqueta} necesita al menos ${LIMITES.telefonoMinimo} caracteres.`;
  }
  if (limpio.length > maximo) return `${etiqueta} no puede pasar de ${maximo} caracteres.`;

  return null;
}

export function falloDireccion(valor: string, etiqueta = "La dirección"): string | null {
  const limpio = valor.trim();

  if (limpio.length < LIMITES.direccionMinima) {
    return `${etiqueta} necesita al menos ${LIMITES.direccionMinima} caracteres.`;
  }

  if (limpio.length > LIMITES.direccionNegocio) {
    return `${etiqueta} no puede pasar de ${LIMITES.direccionNegocio} caracteres.`;
  }

  return null;
}

/** La referencia es opcional, pero la base no admite 1 o 2 caracteres. */
export function falloReferencia(valor: string): string | null {
  const limpio = valor.trim();

  if (!limpio) return null;
  if (limpio.length < LIMITES.referenciaMinima) {
    return `La referencia necesita al menos ${LIMITES.referenciaMinima} caracteres o déjala vacía.`;
  }

  return null;
}

export function falloTexto(
  valor: string,
  etiqueta: string,
  minimo: number,
  maximo: number,
): string | null {
  const limpio = valor.trim();

  if (limpio.length < minimo) return `${etiqueta} necesita al menos ${minimo} caracteres.`;
  if (limpio.length > maximo) return `${etiqueta} no puede pasar de ${maximo} caracteres.`;

  return null;
}

/**
 * La foto de un producto puede ser una ruta subida por la app (/uploads o
 * /images) o una URL http(s) externa.
 */
export function falloImagenProducto(
  valor: string,
  etiqueta = "La imagen",
): string | null {
  const limpio = valor.trim();

  if (!limpio) return null;
  if (limpio.length > LIMITES.imagenProducto) {
    return `${etiqueta} no puede pasar de ${LIMITES.imagenProducto} caracteres.`;
  }
  if (/^\/(uploads|images)\/[a-z0-9/_.-]+$/i.test(limpio)) return null;

  return falloUrl(limpio, etiqueta);
}

/** La foto puede ser una URL http(s) o una ruta subida a /uploads/avatars. */
export function falloAvatar(
  valor: string,
  etiqueta = "La foto de perfil",
): string | null {
  const limpio = valor.trim();

  if (!limpio) return null;
  if (limpio.length > LIMITES.avatar) {
    return `${etiqueta} no puede pasar de ${LIMITES.avatar} caracteres.`;
  }
  if (limpio.startsWith("/uploads/avatars/")) return null;

  return falloUrl(limpio, etiqueta);
}

export function falloUrl(valor: string, etiqueta = "El enlace"): string | null {
  const limpio = valor.trim();

  if (!limpio) return null;

  try {
    const url = new URL(limpio);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return `${etiqueta} debe empezar por http:// o https://.`;
    }
  } catch {
    return `${etiqueta} no parece una dirección válida.`;
  }

  return null;
}

/** Primer error de un objeto de campo → mensaje, o `null` si todo está bien. */
export function primerError(errores: Record<string, string | null>): string | null {
  return Object.values(errores).find((mensaje) => Boolean(mensaje)) ?? null;
}

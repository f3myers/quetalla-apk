import { sql } from "@/server/database/client";
import { ApiError } from "@/server/http";
import {
  actualizarNegocio,
  actualizarNegocioPorAdmin,
  cambiarSuspensionNegocio,
  crearNegocio,
  eliminarNegocio,
  existeCorreoNegocio,
  findNegocioAdmin,
  findNegocioDeUsuario,
  guardarPortadaNegocio,
  listarNegociosDeUsuario,
  type DatosNegocio,
  type NegocioConDatos,
  type NegocioPropio,
} from "@/server/repositories/businesses-owner";
import { idsAdministradoresActivos, notificar } from "@/server/repositories/accounts";
import { verificarLimitePlan } from "@/server/services/plan-limits";
import { borrarImagenSiNoSeUsa } from "@/server/uploads";
import {
  LIMITES,
  falloCorreo,
  falloDireccion,
  falloImagenProducto,
  falloTelefono,
  falloTexto,
  falloUrl,
} from "@/shared/lib/validation";
import type { TipoNegocio } from "@/shared/types/business";
import type { UsuarioSesion } from "@/shared/types/roles";

const TIPOS: TipoNegocio[] = ["local", "servicio", "tienda", "empresa"];

function textoOpcional(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

/** Motivo de suspensión, con el mismo límite que el resto de avisos. */
const MOTIVO_ADMIN = (valor: string | null | undefined) =>
  (valor ?? "").trim().slice(0, 255);

function validar(datos: Record<string, unknown>): DatosNegocio {
  const tipo = String(datos.tipo ?? "") as TipoNegocio;

  if (!TIPOS.includes(tipo)) {
    throw new ApiError(400, "datos_invalidos", "Elige un tipo de negocio válido.");
  }

  const nombre = textoOpcional(datos.nombre);
  const descripcionCorta = textoOpcional(datos.descripcionCorta);
  const descripcion = textoOpcional(datos.descripcion);
  const direccion = textoOpcional(datos.direccion);
  const telefono = textoOpcional(datos.telefono);
  const whatsapp = textoOpcional(datos.whatsapp);
  const correo = textoOpcional(datos.correo).toLowerCase();
  const sitioWeb = textoOpcional(datos.sitioWeb);
  const municipioId = String(datos.municipioId ?? "").trim();

  const error = [
    falloTexto(nombre, "El nombre", LIMITES.nombreMinimo, LIMITES.nombreNegocio),
    falloTexto(descripcionCorta, "La descripción corta", 10, LIMITES.descripcionCorta),
    falloTexto(descripcion, "La descripción", 30, LIMITES.descripcionNegocio),
    falloDireccion(direccion, "La dirección"),
    falloTelefono(telefono, "El teléfono", LIMITES.telefonoNegocio),
    falloTelefono(whatsapp, "El WhatsApp", LIMITES.telefonoNegocio),
    falloCorreo(correo, "El correo del negocio", LIMITES.correoNegocio),
    sitioWeb ? falloUrl(sitioWeb) : null,
    sitioWeb.length > LIMITES.sitioWeb
      ? `El sitio web no puede pasar de ${LIMITES.sitioWeb} caracteres.`
      : null,
    municipioId ? null : "Elige el municipio del negocio.",
  ].find(Boolean);

  if (error) {
    throw new ApiError(400, "datos_invalidos", error);
  }

  const redSocial = (valor: unknown) => {
    const limpio = textoOpcional(valor).replace(/^@/, "");
    return limpio ? limpio.slice(0, LIMITES.enlaceSocial) : null;
  };

  return {
    nombre,
    tipo,
    descripcionCorta,
    descripcion,
    direccion,
    telefono,
    whatsapp,
    correo,
    municipioId,
    sitioWeb: sitioWeb || null,
    instagram: redSocial(datos.instagram),
    facebook: redSocial(datos.facebook),
  };
}

/** Portada opcional: misma regla que las fotos de producto. */
function portadaDe(datos: Record<string, unknown>): string | null {
  const portada = textoOpcional(datos.portada);

  if (!portada) return null;

  const fallo = falloImagenProducto(portada, "La portada");

  if (fallo) {
    throw new ApiError(400, "datos_invalidos", fallo);
  }

  return portada;
}

async function asegurarCorreoLibre(
  correo: string,
  negocioId?: string,
): Promise<void> {
  if (await existeCorreoNegocio(correo, negocioId)) {
    throw new ApiError(
      409,
      "correo_ocupado",
      "Ese correo ya está registrado en otro negocio.",
    );
  }
}

/** Traduce la violación de unicidad que pueda colarse entre el chequeo y el insert. */
function errorDeUnicidad(error: unknown): ApiError | null {
  const fallo = error as {
    code?: string;
    constraint_name?: string;
    detail?: string;
  } | null;

  if (fallo?.code !== "23505") return null;

  const pista = `${fallo.constraint_name ?? ""} ${fallo.detail ?? ""}`;

  return pista.includes("correo")
    ? new ApiError(
        409,
        "correo_ocupado",
        "Ese correo ya está registrado en otro negocio.",
      )
    : new ApiError(409, "datos_duplicados", "Ya existe un negocio con esos datos.");
}

async function municipioExiste(id: string): Promise<boolean> {
  const rows = await sql<{ idmunicipio: string }[]>`
    select idmunicipio from municipio where idmunicipio = ${id} limit 1
  `;

  return Boolean(rows[0]);
}

export async function listarMisNegocios(
  usuarioId: string,
): Promise<NegocioPropio[]> {
  return listarNegociosDeUsuario(usuarioId);
}

export async function crearMiNegocio(
  usuario: UsuarioSesion,
  datos: Record<string, unknown>,
): Promise<{ id: string; slug: string }> {
  const limpios = validar(datos);

  await verificarLimitePlan(usuario.id, "negocios");

  if (!(await municipioExiste(limpios.municipioId))) {
    throw new ApiError(400, "datos_invalidos", "El municipio no existe.");
  }

  await asegurarCorreoLibre(limpios.correo);

  let creado: { id: string; slug: string };

  try {
    creado = await crearNegocio(usuario.id, limpios);
  } catch (error) {
    throw errorDeUnicidad(error) ?? error;
  }

  if ("portada" in datos) {
    await guardarPortadaNegocio(usuario.id, creado.id, portadaDe(datos));
  }

  await notificar(sql, await idsAdministradoresActivos(), {
    titulo: "Negocio pendiente de verificar",
    mensaje: `${usuario.nombre} publicó ${limpios.nombre} y espera revisión.`,
    tipo: "negocio",
    url: "/panel/administrador?seccion=negocios",
  });

  return creado;
}

export async function actualizarMiNegocio(
  usuario: UsuarioSesion,
  negocioId: string,
  datos: Record<string, unknown>,
): Promise<void> {
  const negocio = await findNegocioDeUsuario(usuario.id, negocioId);

  if (!negocio) {
    throw new ApiError(
      404,
      "negocio_no_encontrado",
      "Ese negocio no existe o no es tuyo.",
    );
  }

  if (negocio.suspendido) {
    throw new ApiError(
      409,
      "negocio_suspendido",
      "Tu negocio está suspendido. No puedes editarlo hasta que un administrador lo restaure.",
    );
  }

  const limpios = validar(datos);

  if (!(await municipioExiste(limpios.municipioId))) {
    throw new ApiError(400, "datos_invalidos", "El municipio no existe.");
  }

  await asegurarCorreoLibre(limpios.correo, negocioId);

  let actualizado: boolean;

  try {
    actualizado = await actualizarNegocio(usuario.id, negocioId, limpios);
  } catch (error) {
    throw errorDeUnicidad(error) ?? error;
  }

  if (!actualizado) {
    throw new ApiError(
      404,
      "negocio_no_encontrado",
      "Ese negocio no existe o no es tuyo.",
    );
  }

  if ("portada" in datos) {
    const nueva = portadaDe(datos);
    const { actualizada, anteriores } = await guardarPortadaNegocio(
      usuario.id,
      negocioId,
      nueva,
    );

    if (actualizada) {
      for (const url of anteriores) {
        if (url !== nueva) await borrarImagenSiNoSeUsa(url);
      }
    }
  }
}

export async function obtenerNegocioAdmin(
  negocioId: string,
): Promise<NegocioConDatos> {
  const negocio = await findNegocioAdmin(negocioId);

  if (!negocio) {
    throw new ApiError(404, "negocio_no_encontrado", "Ese negocio no existe.");
  }

  return negocio;
}

/** Edita cualquier negocio desde el panel, aunque esté suspendido. */
export async function actualizarNegocioComoAdmin(
  negocioId: string,
  datos: Record<string, unknown>,
): Promise<void> {
  const negocio = await findNegocioAdmin(negocioId);

  if (!negocio) {
    throw new ApiError(404, "negocio_no_encontrado", "Ese negocio no existe.");
  }

  const limpios = validar(datos);

  if (!(await municipioExiste(limpios.municipioId))) {
    throw new ApiError(400, "datos_invalidos", "El municipio no existe.");
  }

  await asegurarCorreoLibre(limpios.correo, negocioId);

  let actualizado: boolean;

  try {
    actualizado = await actualizarNegocioPorAdmin(negocioId, limpios);
  } catch (error) {
    throw errorDeUnicidad(error) ?? error;
  }

  if (!actualizado) {
    throw new ApiError(404, "negocio_no_encontrado", "Ese negocio no existe.");
  }
}

/** Oculta o restaura un negocio y avisa a su dueño. */
export async function suspenderNegocioComoAdmin(
  actor: UsuarioSesion,
  negocioId: string,
  suspendido: boolean,
  motivo?: string,
): Promise<void> {
  const texto = MOTIVO_ADMIN(motivo);

  if (suspendido && texto.length < 5) {
    throw new ApiError(
      400,
      "motivo_requerido",
      "Explica el motivo de la suspensión (mínimo 5 caracteres).",
    );
  }

  const resultado = await cambiarSuspensionNegocio(
    negocioId,
    suspendido,
    actor.id,
    suspendido ? texto : null,
  );

  if (!resultado) {
    throw new ApiError(404, "negocio_no_encontrado", "Ese negocio no existe.");
  }

  await notificar(sql, [resultado.duenoId], {
    titulo: suspendido
      ? `${resultado.nombre} fue suspendido`
      : `${resultado.nombre} volvió a estar visible`,
    mensaje: suspendido
      ? `Un administrador ocultó tu negocio. Motivo: ${texto}.`
      : "Un administrador restauró tu negocio. Ya aparece de nuevo en el catálogo.",
    tipo: "negocio",
    url: `/panel/negocio/${negocioId}`,
  });
}

export async function eliminarMiNegocio(
  usuario: UsuarioSesion,
  negocioId: string,
): Promise<void> {
  const negocio = await findNegocioDeUsuario(usuario.id, negocioId);

  if (negocio?.suspendido) {
    throw new ApiError(
      409,
      "negocio_suspendido",
      "Tu negocio está suspendido. No puedes eliminarlo hasta que un administrador lo restaure.",
    );
  }

  const eliminado = await eliminarNegocio(usuario.id, negocioId);

  if (!eliminado) {
    throw new ApiError(
      404,
      "negocio_no_encontrado",
      "Ese negocio no existe, ya estaba eliminado o no es tuyo.",
    );
  }
}

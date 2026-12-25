import { sql } from "@/server/database/client";
import {
  actualizarPerfil,
  activarRol,
  findEstadoRol,
  idsAdministradoresActivos,
  notificar,
  solicitarRol,
} from "@/server/repositories/accounts";
import { municipioExiste } from "@/server/repositories/catalogs";
import { ApiError } from "@/server/http";
import { borrarImagenSiNoSeUsa } from "@/server/uploads";
import {
  LIMITES,
  falloAvatar,
  falloNombre,
  falloTelefono,
} from "@/shared/lib/validation";
import type { RolSolicitable, UsuarioSesion } from "@/shared/types/roles";

type CompletarPerfilInput = {
  nombre: string;
  telefono: string;
  avatar: string | null;
  municipioId?: string | null;
  roles: RolSolicitable[];
};

function validarNombre(valor: string): string {
  const nombre = valor.trim().replace(/\s+/g, " ");
  const error = falloNombre(nombre, "Tu nombre");

  if (error) throw new ApiError(400, "datos_invalidos", error);

  return nombre;
}

function validarTelefono(valor: string): string {
  const telefono = valor.trim();
  const error = falloTelefono(telefono, "El teléfono", LIMITES.telefonoUsuario);

  if (error) throw new ApiError(400, "datos_invalidos", error);

  return telefono;
}

/**
 * Completa el perfil y asigna los roles elegidos.
 * `empresario` se activa al instante; `mensajero` queda pendiente y avisa a
 * los administradores. `administrador` no se puede pedir.
 */
export async function completarPerfil(
  usuario: UsuarioSesion,
  datos: CompletarPerfilInput,
): Promise<void> {
  const nombre = validarNombre(datos.nombre);
  const telefono = validarTelefono(datos.telefono);
  const avatar = datos.avatar?.trim() ? datos.avatar.trim().slice(0, LIMITES.avatar) : null;
  const avatarAnterior = usuario.avatar;
  const municipioId = datos.municipioId?.trim() || null;

  if (avatar) {
    const error = falloAvatar(avatar, "La foto de perfil");
    if (error) throw new ApiError(400, "datos_invalidos", error);
  }

  if (municipioId && !(await municipioExiste(sql, municipioId))) {
    throw new ApiError(
      400,
      "datos_invalidos",
      "El municipio elegido no existe.",
    );
  }

  const roles = [...new Set(datos.roles)].filter(
    (rol): rol is RolSolicitable => rol === "empresario" || rol === "mensajero",
  );

  // Los roles ya vienen en la sesión: no hace falta otra consulta.
  const estadoMensajero = usuario.roles.mensajero;

  if (roles.includes("mensajero") && estadoMensajero === "suspendido") {
    throw new ApiError(
      403,
      "mensajero_suspendido",
      "Tu solicitud de mensajero fue suspendida y no puedes volver a solicitarla.",
    );
  }

  const pideMensajero =
    roles.includes("mensajero") &&
    estadoMensajero !== "activo" &&
    estadoMensajero !== "pendiente";

  await sql.begin(async (tx) => {
    await actualizarPerfil(tx, usuario.id, {
      nombre,
      telefono,
      avatar,
      municipioId,
    });

    if (
      roles.includes("empresario") &&
      usuario.roles.empresario !== "activo"
    ) {
      await activarRol(tx, usuario.id, "empresario");
    }

    if (pideMensajero) {
      await solicitarRol(tx, usuario.id, "mensajero");
    }
  });

  if (avatarAnterior && avatarAnterior !== avatar) {
    await borrarImagenSiNoSeUsa(avatarAnterior);
  }

  if (pideMensajero) {
    await notificar(sql, await idsAdministradoresActivos(), {
      titulo: "Nueva solicitud de mensajero",
      mensaje: `${nombre} (${usuario.correo}) quiere repartir en QuéTalla.`,
      tipo: "solicitud",
      url: "/panel/administrador?seccion=solicitudes",
    });
  }
}

/** Solicita el rol de mensajero desde el perfil, sin volver a completarlo. */
export async function solicitarMensajero(usuario: UsuarioSesion): Promise<void> {
  if (!usuario.perfilCompleto) {
    throw new ApiError(403, "perfil_incompleto", "Completa tu perfil antes de solicitar el rol.");
  }

  const estado = await findEstadoRol(usuario.id, "mensajero");

  if (estado === "suspendido") {
    throw new ApiError(
      403,
      "mensajero_suspendido",
      "Tu solicitud fue suspendida y no puedes volver a solicitarla.",
    );
  }

  if (estado === "activo" || estado === "pendiente") return;

  await solicitarRol(sql, usuario.id, "mensajero");

  await notificar(sql, await idsAdministradoresActivos(), {
    titulo: "Nueva solicitud de mensajero",
    mensaje: `${usuario.nombre} (${usuario.correo}) quiere repartir en QuéTalla.`,
    tipo: "solicitud",
    url: "/admin",
  });
}

import { requireApiUsuario } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import { completarPerfil } from "@/server/services/perfil";
import type { RolSolicitable } from "@/shared/types/roles";

/** GET /api/perfil · sesión de la cuenta (perfil, municipio y roles). */
export const GET = ruta(async () => {
  const usuario = await requireApiUsuario();

  return jsonOk(usuario);
});

/** POST /api/perfil · completa los datos personales y asigna roles. */
export const POST = ruta(async (request) => {
  const usuario = await requireApiUsuario();
  const cuerpo = await leerCuerpo(request);

  const roles = Array.isArray(cuerpo.roles)
    ? (cuerpo.roles as unknown[]).filter(
        (rol): rol is RolSolicitable => rol === "empresario" || rol === "mensajero",
      )
    : [];

  await completarPerfil(usuario, {
    nombre: String(cuerpo.nombre ?? ""),
    telefono: String(cuerpo.telefono ?? ""),
    avatar: typeof cuerpo.avatar === "string" ? cuerpo.avatar : null,
    municipioId:
      typeof cuerpo.municipioId === "string" && cuerpo.municipioId
        ? cuerpo.municipioId
        : null,
    roles,
  });

  return jsonOk({ perfilCompleto: true, roles });
});

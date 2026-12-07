import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import { cambiarCuentaUsuario } from "@/server/services/admin";

type Params = { params: Promise<{ id: string }> };

type Accion = "suspender" | "reactivar" | "otorgar_rol" | "quitar_rol";

const ACCIONES: Accion[] = ["suspender", "reactivar", "otorgar_rol", "quitar_rol"];

function esAccion(valor: string): valor is Accion {
  return ACCIONES.includes(valor as Accion);
}

/** PATCH /api/admin/usuarios/[id] · suspender, reactivar u otorgar/quitar un rol. */
export const PATCH = ruta<Params>(async (request, { params }) => {
  const actor = await requireApiRol("administrador");
  const { id } = await params;
  const cuerpo = await leerCuerpo(request);
  const accion = String(cuerpo.accion ?? "");

  if (!esAccion(accion)) {
    throw new ApiError(400, "datos_invalidos", "Acción no válida.");
  }

  await cambiarCuentaUsuario(actor, {
    usuarioId: id,
    accion,
    rol: typeof cuerpo.rol === "string" ? cuerpo.rol : undefined,
  });

  return jsonOk({ ok: true });
});

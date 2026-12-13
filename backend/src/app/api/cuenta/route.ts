import { requireApiUsuario } from "@/server/auth";
import { jsonOk, ruta } from "@/server/http";
import { eliminarCuenta } from "@/server/services/account-deletion";

/** DELETE /api/cuenta · borra la cuenta y sus datos personales. */
export const DELETE = ruta(async () => {
  const usuario = await requireApiUsuario();

  await eliminarCuenta(usuario);

  return jsonOk({ eliminada: true });
});

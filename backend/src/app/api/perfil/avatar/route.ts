import { requireApiUsuario } from "@/server/auth";
import { ApiError, jsonOk, ruta } from "@/server/http";
import { guardarImagen } from "@/server/uploads";

export const runtime = "nodejs";

/**
 * POST /api/perfil/avatar · multipart/form-data con `archivo`.
 * Guarda la foto en data/uploads/avatars y devuelve su ruta pública.
 */
export const POST = ruta(async (request) => {
  const usuario = await requireApiUsuario();

  let formulario: FormData;

  try {
    formulario = await request.formData();
  } catch {
    throw new ApiError(400, "cuerpo_invalido", "La foto no llegó correctamente.");
  }

  const imagen = await guardarImagen(formulario.get("archivo"), "avatars", usuario.id);

  return jsonOk(imagen, 201);
});

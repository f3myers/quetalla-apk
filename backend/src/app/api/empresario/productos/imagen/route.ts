import { requireApiRol } from "@/server/auth";
import { ApiError, jsonOk, ruta } from "@/server/http";
import { guardarImagen } from "@/server/uploads";

export const runtime = "nodejs";

/**
 * POST /api/empresario/productos/imagen · multipart/form-data con `archivo`.
 * Devuelve la ruta pública que después se guarda al publicar el producto.
 */
export const POST = ruta(async (request) => {
  const usuario = await requireApiRol("empresario");

  let formulario: FormData;

  try {
    formulario = await request.formData();
  } catch {
    throw new ApiError(400, "cuerpo_invalido", "La imagen no llegó correctamente.");
  }

  const imagen = await guardarImagen(formulario.get("archivo"), "productos", usuario.id);

  return jsonOk(imagen, 201);
});

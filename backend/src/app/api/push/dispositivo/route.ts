import { requireApiUsuario } from "@/server/auth";
import { ApiError, jsonOk, leerCuerpo, ruta } from "@/server/http";
import {
  eliminarDispositivo,
  guardarDispositivo,
} from "@/server/repositories/push";

const TOKEN_EXPO = /^(Exponent|Expo)PushToken\[[^\]]+\]$/;

/**
 * POST   /api/push/dispositivo · guarda el token del teléfono.
 * DELETE /api/push/dispositivo?token=… · lo quita al cerrar sesión.
 */
export const POST = ruta(async (request) => {
  const usuario = await requireApiUsuario();
  const cuerpo = await leerCuerpo(request);
  const token = String(cuerpo.token ?? "").trim();
  const plataforma =
    cuerpo.plataforma === "android" || cuerpo.plataforma === "ios"
      ? cuerpo.plataforma
      : null;

  if (!TOKEN_EXPO.test(token) || token.length > 255) {
    throw new ApiError(
      400,
      "token_invalido",
      "El token de notificaciones no es válido.",
    );
  }

  await guardarDispositivo(usuario.id, token, plataforma);

  return jsonOk({ registrado: true });
});

export const DELETE = ruta(async (request) => {
  const usuario = await requireApiUsuario();
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";

  if (!TOKEN_EXPO.test(token)) {
    throw new ApiError(
      400,
      "token_invalido",
      "El token de notificaciones no es válido.",
    );
  }

  await eliminarDispositivo(usuario.id, token);

  return jsonOk({ eliminado: true });
});

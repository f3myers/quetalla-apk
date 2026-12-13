import { ApiError } from "@/server/http";

/**
 * Borra la identidad de Supabase Auth con la clave de servicio.
 * Nunca se usa en el cliente: la clave da acceso total al proyecto.
 */
export async function borrarUsuarioAuth(usuarioId: string): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !clave) {
    throw new ApiError(
      503,
      "borrado_no_configurado",
      "El borrado de cuentas no está configurado. Falta SUPABASE_SERVICE_ROLE_KEY en el servidor.",
    );
  }

  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), 10000);

  try {
    const respuesta = await fetch(`${url}/auth/v1/admin/users/${usuarioId}`, {
      method: "DELETE",
      headers: {
        apikey: clave,
        Authorization: `Bearer ${clave}`,
      },
      signal: control.signal,
    });

    // 404: la identidad ya no existe. El resto de la limpieza puede seguir.
    if (!respuesta.ok && respuesta.status !== 404) {
      const detalle = (await respuesta.text()).slice(0, 300);
      console.error(`[cuenta] Supabase Auth ${respuesta.status}: ${detalle}`);

      throw new ApiError(
        502,
        "auth_no_eliminada",
        "No pudimos borrar la cuenta de acceso. Vuelve a intentarlo.",
      );
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;

    console.error("[cuenta] error al borrar en Supabase Auth:", error);

    throw new ApiError(
      502,
      "auth_no_eliminada",
      "No pudimos borrar la cuenta de acceso. Vuelve a intentarlo.",
    );
  } finally {
    clearTimeout(temporizador);
  }
}

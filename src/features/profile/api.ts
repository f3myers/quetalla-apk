import { Platform } from "react-native";
import { API_URL } from "@/config/env";
import { ApiError, apiDatos, apiDelete, apiGet, apiPost } from "@/services/api";
import type { ImagenSubida } from "@/lib/imagenes";
import type {
  MunicipioOpcion,
  RolSolicitable,
  UsuarioSesion,
} from "@/types/user";

type Lista<T> = { total: number; datos: T[] };

/** GET /api/perfil · cuenta, municipio y roles. */
export function obtenerPerfil(
  token: string,
  signal?: AbortSignal,
): Promise<UsuarioSesion> {
  return apiDatos<UsuarioSesion>("/api/perfil", undefined, { token, signal });
}

export type DatosPerfil = {
  nombre: string;
  telefono: string;
  avatar: string | null;
  municipioId: string | null;
  roles: RolSolicitable[];
};

/** POST /api/perfil · guarda los datos personales y solicita roles. */
export async function guardarPerfil(
  token: string,
  datos: DatosPerfil,
): Promise<{ perfilCompleto: boolean; roles: RolSolicitable[] }> {
  const respuesta = await apiPost<{ datos: { perfilCompleto: boolean; roles: RolSolicitable[] } }>(
    "/api/perfil",
    datos,
    { token },
  );

  return respuesta.datos;
}

export type ImagenElegida = {
  uri: string;
  nombre: string;
  tipo: string;
  /** En web, el archivo real que devuelve el selector. */
  archivo?: Blob | null;
};

/** POST /api/perfil/avatar · multipart con `archivo`, devuelve la imagen. */
export async function subirAvatar(
  token: string,
  imagen: ImagenElegida,
): Promise<ImagenSubida> {
  const formulario = new FormData();

  if (Platform.OS === "web" && imagen.archivo) {
    formulario.append("archivo", imagen.archivo);
  } else {
    formulario.append("archivo", {
      uri: imagen.uri,
      name: imagen.nombre,
      type: imagen.tipo,
    } as unknown as Blob);
  }

  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), 40000);

  try {
    const respuesta = await fetch(`${API_URL}/api/perfil/avatar`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formulario,
      signal: control.signal,
    });

    const cuerpo = (await respuesta.json().catch(() => null)) as {
      datos?: { url?: string; miniatura?: string };
      error?: string;
    } | null;

    if (!respuesta.ok) {
      throw new ApiError(
        cuerpo?.error ?? "No se pudo subir la foto.",
        respuesta.status,
      );
    }

    const url = cuerpo?.datos?.url;

    if (!url) throw new ApiError("El servidor no devolvió la foto.", 500);

    return {
      url,
      miniatura: cuerpo?.datos?.miniatura ?? url,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("No se pudo subir la foto. Revisa tu conexión.", 0);
  } finally {
    clearTimeout(temporizador);
  }
}

/** DELETE /api/cuenta · borra la cuenta y sus datos personales. */
export async function eliminarCuentaApi(token: string): Promise<void> {
  await apiDelete<{ datos: { eliminada: boolean } }>("/api/cuenta", undefined, {
    token,
  });
}

/** GET /api/municipios · catálogo público (168 municipios). */
export async function obtenerMunicipios(
  signal?: AbortSignal,
): Promise<MunicipioOpcion[]> {
  const { datos } = await apiGet<Lista<MunicipioOpcion>>(
    "/api/municipios",
    undefined,
    { signal, timeoutMs: 20000 },
  );

  return datos;
}
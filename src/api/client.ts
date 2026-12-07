import { API_URL } from "@/config/env";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type Params = Record<string, string | number | boolean | undefined | null>;

function conParametros(ruta: string, params?: Params) {
  if (!params) return `${API_URL}${ruta}`;

  const partes = Object.entries(params)
    .filter(([, valor]) => valor !== undefined && valor !== null && valor !== "")
    .map(
      ([clave, valor]) =>
        `${encodeURIComponent(clave)}=${encodeURIComponent(String(valor))}`,
    );

  return `${API_URL}${ruta}${partes.length ? `?${partes.join("&")}` : ""}`;
}

/** GET contra la API de la web con tiempo máximo de espera. */
export async function apiGet<T>(
  ruta: string,
  params?: Params,
  opciones?: { signal?: AbortSignal; timeoutMs?: number },
): Promise<T> {
  const control = new AbortController();
  const temporizador = setTimeout(
    () => control.abort(),
    opciones?.timeoutMs ?? 15000,
  );

  const cancelarExterno = () => control.abort();
  opciones?.signal?.addEventListener("abort", cancelarExterno);

  try {
    const respuesta = await fetch(conParametros(ruta, params), {
      headers: { Accept: "application/json" },
      signal: control.signal,
    });

    const cuerpo = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      const mensaje =
        (cuerpo as { error?: string } | null)?.error ??
        "No pudimos conectar con el servidor.";

      throw new ApiError(mensaje, respuesta.status);
    }

    return cuerpo as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (opciones?.signal?.aborted) {
      throw new ApiError("Solicitud cancelada.", 0);
    }
    throw new ApiError(
      "No pudimos conectar con el servidor. Comprueba tu conexión.",
      0,
    );
  } finally {
    clearTimeout(temporizador);
    opciones?.signal?.removeEventListener("abort", cancelarExterno);
  }
}

import { API_URL } from "@/config/env";

export class ApiError extends Error {
  status: number;
  codigo: string | null;
  extra: Record<string, unknown>;

  constructor(
    message: string,
    status = 0,
    codigo: string | null = null,
    extra: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.codigo = codigo;
    this.extra = extra;
  }
}

type Params = Record<string, string | number | boolean | undefined | null>;

export type OpcionesPeticion = {
  signal?: AbortSignal;
  timeoutMs?: number;
  /** Access token de Supabase para los endpoints con sesión. */
  token?: string | null;
  cuerpo?: unknown;
  headers?: Record<string, string>;
};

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

/** Petición con tiempo máximo de espera, JSON y errores con código. */
async function peticion<T>(
  metodo: string,
  ruta: string,
  params?: Params,
  opciones?: OpcionesPeticion,
): Promise<T> {
  const control = new AbortController();
  const temporizador = setTimeout(
    () => control.abort(),
    opciones?.timeoutMs ?? 15000,
  );

  const cancelarExterno = () => control.abort();
  opciones?.signal?.addEventListener("abort", cancelarExterno);

  const cabeceras: Record<string, string> = {
    Accept: "application/json",
    ...opciones?.headers,
  };

  if (opciones?.token) {
    cabeceras.Authorization = `Bearer ${opciones.token}`;
  }

  if (opciones?.cuerpo !== undefined) {
    cabeceras["Content-Type"] = "application/json";
  }

  try {
    const respuesta = await fetch(conParametros(ruta, params), {
      method: metodo,
      headers: cabeceras,
      body:
        opciones?.cuerpo !== undefined
          ? JSON.stringify(opciones.cuerpo)
          : undefined,
      signal: control.signal,
    });

    const texto = await respuesta.text();
    const cuerpo = texto ? (JSON.parse(texto) as unknown) : null;

    if (!respuesta.ok) {
      const fallo = (cuerpo ?? {}) as {
        error?: string;
        codigo?: string;
      } & Record<string, unknown>;

      throw new ApiError(
        fallo.error ?? "No pudimos conectar con el servidor.",
        respuesta.status,
        fallo.codigo ?? null,
        fallo,
      );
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

/** GET sin sesión (catálogo público). */
export function apiGet<T>(
  ruta: string,
  params?: Params,
  opciones?: OpcionesPeticion,
): Promise<T> {
  return peticion<T>("GET", ruta, params, opciones);
}

type RespuestaDatos<T> = { datos: T };

/**
 * GET que desenvuelve el sobre `{ datos }` de la API. Con `token` la petición
 * viaja autenticada (Bearer); sin él el backend la trata como pública.
 */
export async function apiDatos<T>(
  ruta: string,
  params?: Params,
  opciones?: OpcionesPeticion,
): Promise<T> {
  const respuesta = await peticion<RespuestaDatos<T>>(
    "GET",
    ruta,
    params,
    opciones,
  );

  return respuesta.datos;
}

export async function apiPost<T>(
  ruta: string,
  cuerpo: unknown,
  opciones?: OpcionesPeticion,
): Promise<T> {
  return peticion<T>("POST", ruta, undefined, { ...opciones, cuerpo });
}

export async function apiPatch<T>(
  ruta: string,
  cuerpo: unknown,
  opciones?: OpcionesPeticion,
): Promise<T> {
  return peticion<T>("PATCH", ruta, undefined, { ...opciones, cuerpo });
}

export async function apiPut<T>(
  ruta: string,
  cuerpo: unknown,
  opciones?: OpcionesPeticion,
): Promise<T> {
  return peticion<T>("PUT", ruta, undefined, { ...opciones, cuerpo });
}

export async function apiDelete<T>(
  ruta: string,
  params?: Params,
  opciones?: OpcionesPeticion,
): Promise<T> {
  return peticion<T>("DELETE", ruta, params, opciones);
}
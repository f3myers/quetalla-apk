import { NextResponse } from "next/server";
import { AuthNoDisponibleError } from "@/server/auth-errors";

/**
 * Error de negocio con código estable. El frontend usa `codigo` para decidir
 * (por ejemplo `perfil_incompleto` → mandar a /completar-perfil).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly codigo: string;
  readonly extra?: Record<string, unknown>;

  constructor(
    status: number,
    codigo: string,
    mensaje: string,
    extra?: Record<string, unknown>,
  ) {
    super(mensaje);
    this.name = "ApiError";
    this.status = status;
    this.codigo = codigo;
    this.extra = extra;
  }
}

/** Envuelve un manejador de ruta: cualquier error acaba en `jsonError`. */
export function ruta<C>(
  manejador: (request: Request, contexto: C) => Promise<NextResponse>,
) {
  return async (request: Request, contexto: C): Promise<NextResponse> => {
    try {
      return await manejador(request, contexto);
    } catch (error) {
      return jsonError(error);
    }
  };
}

export function jsonOk<T>(datos: T, status = 200): NextResponse {
  return NextResponse.json(
    { datos },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function jsonError(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, codigo: error.codigo, ...error.extra },
      { status: error.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  // Sesión no verificable por un fallo de red/Auth: se puede reintentar.
  if (error instanceof AuthNoDisponibleError) {
    return NextResponse.json(
      {
        error: "No hemos podido comprobar tu sesión. Vuelve a intentarlo.",
        codigo: "auth_no_disponible",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  console.error("API", error);

  return NextResponse.json(
    {
      error: "Ha ocurrido un problema inesperado.",
      codigo: "error_interno",
    },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );
}

/** Lee el cuerpo JSON y falla con 400 si no es un objeto. */
export async function leerCuerpo(request: Request): Promise<Record<string, unknown>> {
  try {
    const cuerpo = await request.json();
    if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
      throw new ApiError(400, "cuerpo_invalido", "El cuerpo de la petición no es válido.");
    }
    return cuerpo as Record<string, unknown>;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, "cuerpo_invalido", "El cuerpo de la petición no es un JSON válido.");
  }
}


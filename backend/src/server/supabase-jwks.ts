import type { JWK } from "@supabase/supabase-js";

type Jwks = { keys: JWK[] };

/**
 * Claves públicas del proyecto para validar los JWT en local.
 *
 * `getClaims()` las descarga y las guarda 10 minutos; si la descarga falla
 * justo al caducar, la sesión parece inválida y el usuario acaba en el login.
 * Aquí se conservan durante toda la vida del proceso (single-flight) para que
 * la verificación no dependa de la red después de la primera descarga.
 * Las claves son públicas; no hay ningún secreto.
 */
let cache: Jwks | null = null;
let descarga: Promise<Jwks | null> | null = null;

export async function obtenerJwks(): Promise<Jwks | null> {
  if (cache) return cache;
  if (descarga) return descarga;

  descarga = descargarJwks().finally(() => {
    descarga = null;
  });

  return descarga;
}

async function descargarJwks(): Promise<Jwks | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !clave) return null;

  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), 5000);

  try {
    const respuesta = await fetch(`${url}/auth/v1/.well-known/jwks.json`, {
      headers: { apikey: clave },
      cache: "no-store",
      signal: control.signal,
    });

    if (!respuesta.ok) return null;

    const datos = (await respuesta.json()) as Jwks;

    if (!Array.isArray(datos?.keys) || datos.keys.length === 0) return null;

    cache = datos;
    return datos;
  } catch {
    return null;
  } finally {
    clearTimeout(temporizador);
  }
}

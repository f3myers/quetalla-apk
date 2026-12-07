import postgres from "postgres";

/**
 * Backend · conexión a PostgreSQL.
 * Este módulo solo debe importarse desde código de servidor
 * (Server Components, Route Handlers, Server Actions).
 */

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Falta la variable DATABASE_URL en .env.local");
}

/** Supabase exige SSL; el clúster local de `scripts/local-db.mjs` no lo usa. */
function requiereSsl(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host !== "localhost" && host !== "127.0.0.1";
  } catch {
    return true;
  }
}

const globalForDb = globalThis as unknown as {
  sql: postgres.Sql | undefined;
};

export const sql =
  globalForDb.sql ??
  postgres(connectionString, {
    ssl: requiereSsl(connectionString) ? "require" : false,
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    types: {
      // Las columnas `timestamp without time zone` guardan UTC (now()), pero el
      // driver las leía como hora local y desplazaba las fechas varias horas.
      date: {
        to: 1184,
        from: [1082, 1114, 1184],
        serialize: (valor: Date | string) =>
          (valor instanceof Date ? valor : new Date(valor)).toISOString(),
        parse: (valor: string) => {
          const texto = valor.trim();

          if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
            return new Date(`${texto}T00:00:00Z`);
          }

          const iso = texto.replace(" ", "T");
          const conZona = /[zZ]|[+-]\d{2}(:?\d{2})?$/.test(iso);

          return new Date(conZona ? iso : `${iso}Z`);
        },
      },
    },
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.sql = sql;
}

/**
 * Códigos que devuelve PostgreSQL (o el driver) cuando el problema es de
 * infraestructura y no de una consulta concreta.
 */
const CODIGOS_DE_CONEXION = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "ENOTFOUND",
  "ETIMEDOUT",
  "CONNECT_TIMEOUT",
  "XX000", // p. ej. "tenant/user ... not found" del pooler de Supabase
]);

/** `true` si el fallo es de infraestructura (red, pooler) y no de la consulta. */
function esFalloDeConexion(error: unknown): boolean {
  const codigo = (error as { code?: string } | null)?.code;

  return Boolean(codigo && CODIGOS_DE_CONEXION.has(codigo));
}

/**
 * Traduce fallos de conexión a un mensaje accionable.
 * Un error de SQL (columna inexistente, tipo inválido…) se devuelve intacto
 * para no ocultar bugs reales.
 */
export function errorDeBaseDeDatos(error: unknown): Error {
  if (!esFalloDeConexion(error)) {
    return error instanceof Error ? error : new Error(String(error));
  }

  return new Error(
    "No se pudo conectar con la base de datos. Revisa DATABASE_URL en .env.local: " +
      "el proyecto de Supabase puede estar pausado, eliminado o inaccesible desde esta red.",
    { cause: error },
  );
}

/**
 * Ejecuta una consulta traduciendo los fallos de conexión.
 * Con `intentos > 1` vuelve a probar solo si el fallo fue de conexión, con una
 * espera creciente y acotada: nunca reintenta errores de SQL.
 */
export async function ejecutarConsulta<T>(
  consulta: () => Promise<T>,
  { intentos = 1, esperaMs = 300 }: { intentos?: number; esperaMs?: number } = {},
): Promise<T> {
  const total = Math.max(1, intentos);

  for (let intento = 1; ; intento += 1) {
    try {
      return await consulta();
    } catch (error) {
      if (intento >= total || !esFalloDeConexion(error)) {
        throw errorDeBaseDeDatos(error);
      }

      await new Promise((listo) => setTimeout(listo, esperaMs * intento));
    }
  }
}

/**
 * Lectura con reintento acotado: el pooler falla a veces al abrir conexión y
 * una pantalla no debería caerse por eso. Solo se reintentan fallos de red.
 */
export function consultaConReintento<T>(
  consulta: () => Promise<T>,
): Promise<T> {
  return ejecutarConsulta(consulta, { intentos: 3, esperaMs: 300 });
}

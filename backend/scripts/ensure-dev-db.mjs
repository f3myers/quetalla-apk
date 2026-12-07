#!/usr/bin/env node
/**
 * Paso previo a `next dev`: arranca el clúster PostgreSQL local cuando
 * `DATABASE_URL` apunta a 127.0.0.1/localhost. Tras reiniciar el equipo el
 * clúster queda detenido y la app devolvía errores en cuanto tocaba la base.
 *
 * Con Supabase u otra base remota no hace nada. Si el clúster local aún no
 * existe pide ejecutar el `setup` en vez de arrancar una base vacía.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(process.cwd());
const HOSTS_LOCALES = new Set(["127.0.0.1", "localhost", "::1"]);

function leerEnv(nombre) {
  const ruta = join(ROOT, nombre);
  if (!existsSync(ruta)) return {};

  const valores = {};
  for (const linea of readFileSync(ruta, "utf8").split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith("#")) continue;

    const igual = limpia.indexOf("=");
    if (igual <= 0) continue;

    const clave = limpia.slice(0, igual).trim();
    const valor = limpia.slice(igual + 1).trim().replace(/^['"]|['"]$/g, "");
    valores[clave] = valor;
  }

  return valores;
}

const entorno = {
  ...leerEnv(".env"),
  ...leerEnv(".env.local"),
  ...Object.fromEntries(
    Object.entries(process.env).filter(([, valor]) => valor !== undefined),
  ),
};

const databaseUrl = entorno.DATABASE_URL;
if (!databaseUrl) process.exit(0);

let url;
try {
  url = new URL(databaseUrl);
} catch {
  process.exit(0);
}

if (!HOSTS_LOCALES.has(url.hostname)) process.exit(0);

const puerto = url.port || "5432";
const puertoLocal = entorno.PG_LOCAL_PORT ?? "5499";

// Otra instancia local (puerto distinto): no la gestionamos nosotros.
if (puerto !== puertoLocal) process.exit(0);

const baseDir =
  entorno.PG_LOCAL_DATA ??
  join(
    process.env.LOCALAPPDATA ?? join(ROOT, ".localdb"),
    "pagina-localdb",
  );
const dataDir = join(baseDir, "data");
const pgBin = entorno.PG_BIN ?? "C:\\Program Files\\PostgreSQL\\19\\bin";

if (!existsSync(join(pgBin, "pg_ctl.exe"))) {
  console.error(`[db-local] No encuentro PostgreSQL en "${pgBin}".`);
  console.error("[db-local] Define PG_BIN o instala PostgreSQL.");
  process.exit(1);
}

if (!existsSync(join(dataDir, "PG_VERSION"))) {
  console.error(`[db-local] No existe el clúster local en ${dataDir}.`);
  console.error(
    "[db-local] Créalo una vez con: node scripts/local-db.mjs setup",
  );
  process.exit(1);
}

const resultado = spawnSync(
  process.execPath,
  [join(ROOT, "scripts", "local-db.mjs"), "start"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      PG_LOCAL_PORT: puertoLocal,
      PG_LOCAL_DATA: baseDir,
      PG_BIN: pgBin,
    },
  },
);

process.exit(resultado.status ?? 1);

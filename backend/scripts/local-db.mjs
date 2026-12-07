#!/usr/bin/env node
/**
 * Clúster PostgreSQL local para desarrollo, sin Docker ni Supabase local.
 *
 *   node scripts/local-db.mjs setup    # crea, arranca y siembra (seguro de repetir)
 *   node scripts/local-db.mjs start
 *   node scripts/local-db.mjs stop
 *   node scripts/local-db.mjs status
 *   node scripts/local-db.mjs reset    # borra los datos locales y vuelve a sembrar
 *
 * Variables opcionales: PG_BIN, PG_LOCAL_DATA, PG_LOCAL_PORT.
 * No toca el servicio PostgreSQL del puerto 5432 ni `.env.local`.
 */
import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";

const PG_BIN = process.env.PG_BIN ?? "C:\\Program Files\\PostgreSQL\\19\\bin";
const ROOT = resolve(process.cwd());
const BASE_DIR =
  process.env.PG_LOCAL_DATA ??
  join(
    process.env.LOCALAPPDATA ?? join(ROOT, ".localdb"),
    "pagina-localdb",
  );
const DATA_DIR = join(BASE_DIR, "data");
const LOG_FILE = join(BASE_DIR, "postgres.log");
const PORT = Number(process.env.PG_LOCAL_PORT ?? 5499);
const DB_NAME = "pagina";
const DATABASE_URL = `postgresql://postgres@127.0.0.1:${PORT}/${DB_NAME}`;

const MIGRATIONS_DIR = join(ROOT, "db", "migrations");
const STUBS_FILE = join(ROOT, "db", "local", "00_supabase_stubs.sql");
const APPLY_SCRIPT = join(ROOT, "scripts", "apply-migration.mjs");

const CATALOGS = [
  ["provinces.sql", "provincia"],
  ["municipalities.sql", "municipio"],
  ["currencies.sql", "moneda"],
  ["payment-methods.sql", "metodopago"],
  ["product-categories.sql", "categoriaproducto"],
  ["services.sql", "categoriaservicio"],
  ["business-categories.sql", "etiqueta"],
  ["amenities.sql", "amenidad"],
];

const bin = (name) => join(PG_BIN, `${name}.exe`);

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    ...options,
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} terminó con código ${result.status}`);
  }

  return result;
}

function query(sql) {
  const result = spawnSync(
    bin("psql"),
    [
      "-h",
      "127.0.0.1",
      "-p",
      String(PORT),
      "-U",
      "postgres",
      "-d",
      DB_NAME,
      "-tAc",
      sql,
    ],
    { encoding: "utf8", env: { ...process.env, PGCLIENTENCODING: "UTF8" } },
  );

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || "psql falló");
  }

  return result.stdout.trim();
}

function clusterAcceptsConnections() {
  const result = spawnSync(bin("pg_isready"), [
    "-h",
    "127.0.0.1",
    "-p",
    String(PORT),
  ]);
  return result.status === 0;
}

function initializeCluster() {
  if (existsSync(join(DATA_DIR, "PG_VERSION"))) return;

  console.log(`Inicializando clúster en ${DATA_DIR} …`);
  mkdirSync(DATA_DIR, { recursive: true });
  run(bin("initdb"), [
    "-D",
    DATA_DIR,
    "-U",
    "postgres",
    "-A",
    "trust",
    "-E",
    "UTF8",
    "--no-locale",
  ]);
  appendFileSync(
    join(DATA_DIR, "postgresql.conf"),
    `\n# Clúster local de desarrollo (pagina)\nport = ${PORT}\nlisten_addresses = '127.0.0.1'\n`,
  );
}

function startCluster() {
  if (clusterAcceptsConnections()) {
    console.log(`El clúster ya está en marcha en 127.0.0.1:${PORT}.`);
    return;
  }

  run(
    bin("pg_ctl"),
    ["-D", DATA_DIR, "-l", LOG_FILE, "-w", "start"],
    { stdio: "ignore" },
  );

  if (!clusterAcceptsConnections()) {
    throw new Error(`El clúster no arrancó. Revisa ${LOG_FILE}.`);
  }

  console.log(`Clúster en marcha en 127.0.0.1:${PORT}.`);
}

function stopCluster() {
  if (!clusterAcceptsConnections()) {
    console.log("El clúster no está en marcha.");
    return;
  }

  run(
    bin("pg_ctl"),
    ["-D", DATA_DIR, "-m", "fast", "-w", "stop"],
    { stdio: "ignore" },
  );
  console.log("Clúster detenido.");
}

function ensureDatabase() {
  const exists = spawnSync(
    bin("psql"),
    [
      "-h",
      "127.0.0.1",
      "-p",
      String(PORT),
      "-U",
      "postgres",
      "-d",
      "postgres",
      "-tAc",
      `select 1 from pg_database where datname = '${DB_NAME}'`,
    ],
    { encoding: "utf8" },
  );

  if (exists.status !== 0) {
    throw new Error(exists.stderr.trim() || "No se pudo consultar pg_database");
  }

  if (exists.stdout.trim() === "1") return false;

  run(bin("createdb"), [
    "-h",
    "127.0.0.1",
    "-p",
    String(PORT),
    "-U",
    "postgres",
    DB_NAME,
  ]);
  console.log(`Base de datos «${DB_NAME}» creada.`);
  return true;
}

function applySqlFile(file) {
  run(process.execPath, [APPLY_SCRIPT, file], {
    env: { ...process.env, DATABASE_URL },
  });
}

function schemaExists() {
  return query("select to_regclass('public.usuario')") !== "";
}

function seedCatalogs() {
  for (const [file, table] of CATALOGS) {
    const count = Number(query(`select count(*) from public."${table}"`));

    if (count > 0) {
      console.log(`Catálogo ${table}: ya tiene ${count} filas, se omite.`);
      continue;
    }

    console.log(`Cargando catálogo ${table} (${file}) …`);
    applySqlFile(join(ROOT, "scripts", file));
  }
}

function setup() {
  initializeCluster();
  startCluster();
  ensureDatabase();

  if (schemaExists()) {
    console.log("El esquema ya existe: se omiten las migraciones.");
  } else {
    applySqlFile(STUBS_FILE);

    const migrations = readdirSync(MIGRATIONS_DIR)
      .filter((name) => name.endsWith(".sql"))
      .sort();

    for (const migration of migrations) {
      applySqlFile(join(MIGRATIONS_DIR, migration));
    }
  }

  seedCatalogs();

  console.log("");
  console.log("Base local lista.");
  console.log(`DATABASE_URL=${DATABASE_URL}`);
  console.log(
    "Pon esa línea en .env.local solo si vas a trabajar contra datos locales.",
  );
}

function reset() {
  if (!BASE_DIR.includes("pagina-localdb")) {
    throw new Error(`Ruta inesperada para borrar: ${BASE_DIR}`);
  }

  stopCluster();
  rmSync(BASE_DIR, { recursive: true, force: true });
  console.log("Datos locales borrados.");
  setup();
}

const command = process.argv[2] ?? "status";

switch (command) {
  case "setup":
    setup();
    break;
  case "start":
    initializeCluster();
    startCluster();
    console.log(`DATABASE_URL=${DATABASE_URL}`);
    break;
  case "stop":
    stopCluster();
    break;
  case "status":
    console.log(
      clusterAcceptsConnections()
        ? `En marcha en 127.0.0.1:${PORT}.`
        : "Detenido.",
    );
    console.log(`Datos: ${DATA_DIR}`);
    console.log(`Log:   ${LOG_FILE}`);
    break;
  case "reset":
    reset();
    break;
  default:
    console.error(`Comando desconocido: ${command}`);
    console.error("Usa: setup | start | stop | status | reset");
    process.exitCode = 1;
}

#!/usr/bin/env node
/**
 * Aplica un archivo SQL completo contra `DATABASE_URL`.
 * Lo usa `scripts/local-db.mjs` al crear una base nueva.
 *
 *   node scripts/apply-migration.mjs db/migrations/001_suscripcion.sql
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import postgres from "postgres";

const archivo = process.argv[2];
const url = process.env.DATABASE_URL;

if (!archivo) {
  console.error("Falta la ruta del archivo SQL.");
  process.exit(1);
}

if (!url) {
  console.error("Falta DATABASE_URL.");
  process.exit(1);
}

function requiereSsl(cadena) {
  try {
    const host = new URL(cadena).hostname;
    return host !== "localhost" && host !== "127.0.0.1";
  } catch {
    return true;
  }
}

const sql = postgres(url, {
  ssl: requiereSsl(url) ? "require" : false,
  max: 1,
});

try {
  const contenido = readFileSync(resolve(archivo), "utf8");
  await sql.unsafe(contenido);
  console.log(`Aplicado: ${archivo}`);
} catch (error) {
  console.error(`Falló ${archivo}:`, error.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}

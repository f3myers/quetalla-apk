#!/usr/bin/env node
/**
 * Borra las imágenes huérfanas de data/uploads: archivos que ninguna fila de la
 * base usa y que llevan más horas que el margen de seguridad.
 * Es el único lugar donde vive la limpieza de huérfanos.
 *
 * Uso, desde la carpeta backend:
 *   node scripts/limpiar-huerfanos.mjs              -> borra huérfanos de más de 24 h
 *   node scripts/limpiar-huerfanos.mjs --simular    -> solo muestra lo que borraría
 *   node scripts/limpiar-huerfanos.mjs --horas=1
 *
 * Lee DATABASE_URL del entorno o de backend/.env.local. Para programarlo cada
 * semana en el servidor:
 *   0 4 * * 0 cd /ruta/backend && node scripts/limpiar-huerfanos.mjs
 */
import { existsSync, readFileSync } from "node:fs";
import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

const CARPETAS = ["avatars", "negocios", "productos", "eventos"];
const RAIZ = path.join(process.cwd(), "data", "uploads");
const PREFIJO_PUBLICO = "/uploads/";
const HORAS_POR_DEFECTO = 24;

/** Mismos nombres que genera el servidor: uuid del autor + uuid + `-min` opcional. */
const NOMBRE_IMAGEN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(-min)?\.(jpg|png|webp|gif)$/i;

const argumentos = process.argv.slice(2);
const simular = argumentos.includes("--simular");
const horas = Number(
  argumentos.find((valor) => valor.startsWith("--horas="))?.split("=")[1] ??
    HORAS_POR_DEFECTO,
);

if (!Number.isFinite(horas) || horas < 0) {
  console.error("Usa --horas con un número mayor o igual que 0.");
  process.exit(1);
}

/** Copia DATABASE_URL de backend/.env.local si no está en el entorno. */
function cargarEnvLocal() {
  if (process.env.DATABASE_URL) return;

  const ruta = path.resolve(process.cwd(), ".env.local");

  if (!existsSync(ruta)) return;

  for (const linea of readFileSync(ruta, "utf8").split(/\r?\n/)) {
    const partes = linea.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);

    if (!partes || process.env[partes[1]] !== undefined) continue;

    let valor = partes[2];

    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }

    process.env[partes[1]] = valor;
  }
}

function requiereSsl(cadena) {
  try {
    const host = new URL(cadena).hostname;
    return host !== "localhost" && host !== "127.0.0.1";
  } catch {
    return true;
  }
}

async function listarArchivos(carpeta = RAIZ, prefijo = "") {
  let entradas;

  try {
    entradas = await readdir(carpeta, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }

  const salida = [];

  for (const entrada of entradas) {
    const ruta = path.join(carpeta, entrada.name);
    const clave = prefijo ? `${prefijo}/${entrada.name}` : entrada.name;

    if (entrada.isDirectory()) {
      salida.push(...(await listarArchivos(ruta, clave)));
    } else if (entrada.isFile()) {
      const info = await stat(ruta);
      salida.push({ ruta, clave, bytes: info.size, modificadoEn: info.mtimeMs });
    }
  }

  return salida;
}

/** Agrupa principal y miniatura bajo la clave de la imagen principal. */
function agruparImagenes(archivos) {
  const imagenes = new Map();

  for (const archivo of archivos) {
    const corte = archivo.clave.indexOf("/");

    if (corte < 1) continue;

    const carpeta = archivo.clave.slice(0, corte);
    const nombre = archivo.clave.slice(corte + 1);

    if (!CARPETAS.includes(carpeta) || !NOMBRE_IMAGEN.test(nombre)) continue;

    const miniatura = /-min\.[a-z0-9]+$/i.test(nombre);
    const principal = miniatura
      ? nombre.replace(/-min(\.[a-z0-9]+)$/i, "$1")
      : nombre;
    const clave = `${carpeta}/${principal}`;
    const grupo = imagenes.get(clave) ?? { principal: null, miniatura: null };

    if (miniatura) grupo.miniatura = archivo;
    else grupo.principal = archivo;

    imagenes.set(clave, grupo);
  }

  return imagenes;
}

function kb(bytes) {
  return `${Math.round(bytes / 1024)} KB`;
}

cargarEnvLocal();

const url = process.env.DATABASE_URL;

if (!url) {
  console.error(
    "Falta DATABASE_URL. Define la variable o ponla en backend/.env.local.",
  );
  process.exit(1);
}

const sql = postgres(url, { ssl: requiereSsl(url) ? "require" : false, max: 1 });

try {
  const filas = await sql`
    select avatar as url from usuario where avatar is not null
    union
    select url from imagennegocio where url is not null
    union
    select url from imagenproducto where url is not null
    union
    select url from imagenevento where url is not null
    union
    select imagenurl from producto where imagenurl is not null
  `;

  const enUso = new Set(filas.map((fila) => fila.url));
  const imagenes = agruparImagenes(await listarArchivos());
  const limite = Date.now() - horas * 60 * 60 * 1000;

  let cantidad = 0;
  let bytes = 0;

  for (const [clave, { principal, miniatura }] of imagenes) {
    const info = principal ?? miniatura;

    if (info.modificadoEn > limite) continue;
    if (enUso.has(`${PREFIJO_PUBLICO}${clave}`)) continue;

    const peso = (principal?.bytes ?? 0) + (miniatura?.bytes ?? 0);

    cantidad += 1;
    bytes += peso;

    console.log(
      `${simular ? "Se borraría" : "Borrando"} ${clave} (${kb(peso)})`,
    );

    if (simular) continue;

    for (const archivo of [principal, miniatura]) {
      if (!archivo) continue;

      await unlink(archivo.ruta).catch((error) => {
        if (error.code !== "ENOENT") throw error;
      });
    }
  }

  if (cantidad === 0) {
    console.log(`No hay imágenes huérfanas de más de ${horas} h.`);
  } else {
    console.log(
      `${simular ? "Huérfanas encontradas" : "Borradas"}: ${cantidad} imágenes, ${kb(bytes)} liberados (margen: ${horas} h).`,
    );
  }
} catch (error) {
  console.error("Falló la limpieza de huérfanos:", error.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}

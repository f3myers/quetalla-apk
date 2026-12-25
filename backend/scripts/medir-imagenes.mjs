/**
 * Mide cuánto ahorra la compresión del servidor: compara el archivo original
 * con el WebP principal y con la miniatura de 400 px. Usa la misma compresión
 * que `src/server/uploads.ts`: WebP con peso objetivo y calidad que baja de 8
 * en 8 puntos (de 80 % a 50 %) solo si hace falta.
 *
 * Uso, desde la carpeta backend:
 *   node scripts/medir-imagenes.mjs                    -> data/uploads completa
 *   node scripts/medir-imagenes.mjs C:/fotos           -> una carpeta o archivos
 *   node scripts/medir-imagenes.mjs foto.jpg --uso=negocio
 */
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import {
  LIMITES,
  MINIATURA,
  comprimirWebp,
} from "../src/server/compresion-imagenes.mjs";

/** Nombres cortos que acepta `--uso`; también valen las carpetas reales. */
const ALIAS_USO = {
  avatar: "avatars",
  negocio: "negocios",
  producto: "productos",
  evento: "eventos",
};

const argumentos = process.argv.slice(2);
const usoElegido = argumentos
  .find((valor) => valor.startsWith("--uso="))
  ?.split("=")[1];
const usoPedido = usoElegido ? (ALIAS_USO[usoElegido] ?? usoElegido) : undefined;
const entrada = argumentos.find((valor) => !valor.startsWith("--")) ?? "data/uploads";

const EXTENSIONES = /\.(jpe?g|png|webp|gif)$/i;

async function listarArchivos(ruta) {
  const info = await stat(ruta);

  if (info.isFile()) return [ruta];

  const salida = [];

  for (const hijo of await readdir(ruta)) {
    salida.push(...(await listarArchivos(path.join(ruta, hijo))));
  }

  return salida;
}

function usoDe(ruta) {
  if (usoPedido && LIMITES[usoPedido]) return usoPedido;

  const carpeta = path.basename(path.dirname(ruta));

  return LIMITES[carpeta] ? carpeta : "negocios";
}

function kb(bytes) {
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function ahorro(original, final) {
  if (!original) return "0 %";
  return `${Math.round((1 - final / original) * 100)} %`;
}

const archivos = (await listarArchivos(entrada)).filter((ruta) =>
  EXTENSIONES.test(ruta),
);

if (archivos.length === 0) {
  console.log(`No hay fotos en ${entrada}.`);
  process.exit(0);
}

console.log("Archivo | Uso | Original | WebP | Calidad | Miniatura | Ahorro");
console.log("---|---|---:|---:|---:|---:|---:");

let totalOriginal = 0;
let totalWebp = 0;
let totalMini = 0;

for (const archivo of archivos) {
  const uso = usoDe(archivo);
  const limitado = LIMITES[uso];
  const original = (await stat(archivo)).size;
  const principal = await comprimirWebp(archivo, limitado);
  const miniatura = await comprimirWebp(
    archivo,
    MINIATURA,
    MINIATURA.calidad,
  );

  totalOriginal += original;
  totalWebp += principal.contenido.length;
  totalMini += miniatura.contenido.length;

  console.log(
    `${path.basename(archivo)} | ${uso} | ${kb(original)} | ${kb(principal.contenido.length)} | ${principal.calidad} % | ${kb(miniatura.contenido.length)} | ${ahorro(original, principal.contenido.length)}`,
  );
}

console.log(
  `TOTAL (${archivos.length} fotos) | | ${kb(totalOriginal)} | ${kb(totalWebp)} | | ${kb(totalMini)} | ${ahorro(totalOriginal, totalWebp)}`,
);

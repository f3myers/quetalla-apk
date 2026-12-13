/**
 * Mide el ahorro real de las fotos: compara el archivo original con la
 * versión WebP principal y con la miniatura de 400 px.
 *
 * Uso, desde la carpeta backend:
 *   node scripts/medir-imagenes.mjs                    -> data/uploads completa
 *   node scripts/medir-imagenes.mjs C:/fotos           -> una carpeta o archivos
 *   node scripts/medir-imagenes.mjs foto.jpg --uso=negocio
 */
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const LIMITES = {
  avatars: { ancho: 400, calidad: 82 },
  negocios: { ancho: 1600, calidad: 82 },
  productos: { ancho: 1200, calidad: 82 },
  eventos: { ancho: 1200, calidad: 82 },
};

const argumentos = process.argv.slice(2);
const usoPedido = argumentos
  .find((valor) => valor.startsWith("--uso="))
  ?.split("=")[1];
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

console.log("Archivo | Uso | Original | WebP | Miniatura | Ahorro");
console.log("---|---|---:|---:|---:|---:");

let totalOriginal = 0;
let totalWebp = 0;
let totalMini = 0;

for (const archivo of archivos) {
  const uso = usoDe(archivo);
  const limite = LIMITES[uso];
  const original = await sharp(archivo).rotate().toBuffer();
  const webp = await sharp(archivo)
    .rotate()
    .resize({ width: limite.ancho, withoutEnlargement: true, fit: "inside" })
    .webp({ quality: limite.calidad, effort: 4 })
    .toBuffer();
  const mini = await sharp(archivo)
    .rotate()
    .resize({ width: 400, withoutEnlargement: true, fit: "inside" })
    .webp({ quality: 78, effort: 4 })
    .toBuffer();

  totalOriginal += original.length;
  totalWebp += webp.length;
  totalMini += mini.length;

  console.log(
    `${path.basename(archivo)} | ${uso} | ${kb(original.length)} | ${kb(webp.length)} | ${kb(mini.length)} | ${ahorro(original.length, webp.length)}`,
  );
}

console.log(
  `TOTAL (${archivos.length} fotos) | | ${kb(totalOriginal)} | ${kb(totalWebp)} | ${kb(totalMini)} | ${ahorro(totalOriginal, totalWebp)}`,
);

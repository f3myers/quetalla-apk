import * as ImageManipulator from "expo-image-manipulator";
import { Platform } from "react-native";
import {
  LIMITES_IMAGEN,
  PESO_MAXIMO_ENTRADA,
  PESO_MAXIMO_SERVIDOR,
  nombreWebp,
  pesoLegible,
  type UsoImagen,
} from "./imagenes";

/** Datos que devuelve el selector de fotos. */
export type FuenteImagen = {
  uri: string;
  nombre?: string | null;
  tipo?: string | null;
  /** Peso del archivo original, si el selector lo informa. */
  tamano?: number | null;
  /** En web, el archivo real. */
  archivo?: Blob | null;
};

/** Imagen ya reducida y en WebP, lista para subir. */
export type ImagenPreparada = {
  uri: string;
  nombre: string;
  tipo: "image/webp";
  peso: number;
  archivo?: Blob | null;
};

export class ImagenError extends Error {}

/** Peso del archivo en disco; 0 si no se puede medir. */
async function pesoDeUri(uri: string): Promise<number> {
  try {
    const respuesta = await fetch(uri);

    return (await respuesta.blob()).size;
  } catch {
    return 0;
  }
}

async function comprimirNativo(
  uri: string,
  ancho: number,
  pesoMaximo: number,
): Promise<{ uri: string; peso: number }> {
  let calidad = 0.8;
  let salida = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: ancho } }],
    { compress: calidad, format: ImageManipulator.SaveFormat.WEBP },
  );
  let peso = await pesoDeUri(salida.uri);

  // Si todavía pesa mucho, se vuelve a comprimir sin cambiar el tamaño.
  while (peso > pesoMaximo && calidad > 0.45) {
    calidad = Math.max(0.4, calidad - 0.15);
    salida = await ImageManipulator.manipulateAsync(salida.uri, [], {
      compress: calidad,
      format: ImageManipulator.SaveFormat.WEBP,
    });
    peso = await pesoDeUri(salida.uri);
  }

  return { uri: salida.uri, peso };
}

function lienzoAWebp(lienzo: HTMLCanvasElement, calidad: number): Promise<Blob> {
  return new Promise((resolver, rechazar) => {
    lienzo.toBlob(
      (blob) =>
        blob
          ? resolver(blob)
          : rechazar(new ImagenError("No se pudo preparar la imagen.")),
      "image/webp",
      calidad,
    );
  });
}

async function comprimirWeb(
  fuente: FuenteImagen,
  ancho: number,
  pesoMaximo: number,
): Promise<Blob> {
  const original =
    fuente.archivo ?? (await (await fetch(fuente.uri)).blob());
  const mapa = await createImageBitmap(original);
  const escala = Math.min(1, ancho / mapa.width);
  const lienzo = document.createElement("canvas");

  lienzo.width = Math.max(1, Math.round(mapa.width * escala));
  lienzo.height = Math.max(1, Math.round(mapa.height * escala));

  const contexto = lienzo.getContext("2d");

  if (!contexto) throw new ImagenError("No se pudo preparar la imagen.");

  contexto.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  mapa.close?.();

  let calidad = 0.82;
  let webp = await lienzoAWebp(lienzo, calidad);

  while (webp.size > pesoMaximo && calidad > 0.45) {
    calidad = Math.max(0.4, calidad - 0.15);
    webp = await lienzoAWebp(lienzo, calidad);
  }

  return webp;
}

/**
 * Reduce la foto al ancho del uso, la pasa a WebP y comprueba el peso.
 * Si no se puede dejar por debajo del límite del servidor, lanza ImagenError.
 */
export async function prepararImagen(
  fuente: FuenteImagen,
  uso: UsoImagen,
): Promise<ImagenPreparada> {
  const limite = LIMITES_IMAGEN[uso];
  const nombre = nombreWebp(fuente.nombre ?? `foto-${Date.now()}`);

  if (fuente.tamano && fuente.tamano > PESO_MAXIMO_ENTRADA) {
    throw new ImagenError("La foto original es demasiado grande. Elige otra.");
  }

  if (Platform.OS === "web") {
    const webp = await comprimirWeb(fuente, limite.ancho, limite.peso);

    if (webp.size > PESO_MAXIMO_SERVIDOR) {
      throw new ImagenError(
        `La imagen sigue pesando ${pesoLegible(webp.size)}. Elige una foto más pequeña.`,
      );
    }

    return {
      uri: URL.createObjectURL(webp),
      nombre,
      tipo: "image/webp",
      peso: webp.size,
      archivo: webp,
    };
  }

  const { uri, peso } = await comprimirNativo(
    fuente.uri,
    limite.ancho,
    limite.peso,
  );

  if (peso > PESO_MAXIMO_SERVIDOR) {
    throw new ImagenError(
      `La imagen sigue pesando ${pesoLegible(peso)}. Elige una foto más pequeña.`,
    );
  }

  return { uri, nombre, tipo: "image/webp", peso };
}

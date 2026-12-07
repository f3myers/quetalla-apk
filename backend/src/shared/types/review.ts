export type ResenaPublica = {
  id: string;
  valoracion: number;
  comentario: string | null;
  /** Ya formateada en el servidor para evitar desajustes de hidratación. */
  fecha: string;
  autor: {
    nombre: string;
    avatar: string | null;
  };
};

export type MiResena = {
  valoracion: number;
  comentario: string | null;
} | null;

export type ResumenResenas = {
  promedio: number;
  total: number;
  /** De 5 a 1 estrellas. */
  distribucion: { estrellas: number; cantidad: number }[];
};

export function resumirResenas(resenas: ResenaPublica[]): ResumenResenas {
  const total = resenas.length;
  const promedio = total
    ? Math.round(
        (resenas.reduce((suma, r) => suma + r.valoracion, 0) / total) * 10,
      ) / 10
    : 0;

  const distribucion = [5, 4, 3, 2, 1].map((estrellas) => ({
    estrellas,
    cantidad: resenas.filter((r) => Math.round(r.valoracion) === estrellas)
      .length,
  }));

  return { promedio, total, distribucion };
}

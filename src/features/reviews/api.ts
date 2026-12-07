import { apiPost } from "@/services/api";

export type DatosResena = {
  negocio: string;
  valoracion: number;
  comentario: string;
};

/** POST /api/resenas · crea o actualiza la reseña del usuario. */
export async function publicarResena(
  token: string,
  datos: DatosResena,
): Promise<void> {
  await apiPost("/api/resenas", datos, { token });
}
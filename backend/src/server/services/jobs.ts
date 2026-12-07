import { consultaConReintento } from "@/server/database/client";
import { listarOfertasPublicas } from "@/server/repositories/jobs";
import { formatearRangoSalario } from "@/shared/lib/money";
import type { ModalidadEmpleo, TipoEmpleo } from "@/shared/types/job";

/** Oferta tal como la consume la tarjeta móvil de empleo. */
export type JobOfferData = {
  id?: string;
  slug: string;
  titulo: string;
  empresa: string;
  empresaSlug?: string;
  ubicacion: string;
  salario?: string;
  tipo: TipoEmpleo;
  modalidad?: ModalidadEmpleo;
  descripcion?: string;
  publicado?: string;
  destacado?: boolean;
  requisitos?: string[];
  beneficios?: string[];
  vacantes?: number;
  experiencia?: string;
  jornada?: string;
  whatsapp?: string;
};

/** Ofertas abiertas que se muestran en Explorar. */
export async function listarEmpleosPublicos(): Promise<JobOfferData[]> {
  const filas = await consultaConReintento(() => listarOfertasPublicas());

  return filas.map((fila) => ({
    id: fila.id,
    slug: fila.id,
    titulo: fila.puesto,
    empresa: fila.negocio,
    empresaSlug: fila.negocioSlug,
    ubicacion: fila.ubicacion,
    salario: formatearRangoSalario(
      fila.salarioMinimo,
      fila.salarioMaximo,
      fila.moneda,
    ),
    tipo: fila.tipo,
    modalidad: fila.modalidad ?? undefined,
    descripcion: fila.descripcion,
    publicado: fila.publicado,
    destacado: fila.destacado,
    requisitos: fila.requisitos,
    beneficios: fila.beneficios,
    vacantes: fila.vacantes ?? undefined,
    experiencia: fila.experiencia ?? undefined,
    jornada: fila.horario ?? undefined,
    whatsapp: fila.whatsapp ?? undefined,
  }));
}

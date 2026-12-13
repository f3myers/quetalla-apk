import { sql } from "@/server/database/client";
import type { ModalidadEmpleo, TipoEmpleo } from "@/shared/types/job";

/**
 * Backend · ofertas de empleo visibles en Explorar: solo las abiertas, de
 * negocios activos y que no hayan pasado su fecha límite.
 */

export type OfertaPublica = {
  id: string;
  negocioSlug: string;
  negocio: string;
  ubicacion: string;
  puesto: string;
  tipo: TipoEmpleo;
  modalidad: ModalidadEmpleo | null;
  descripcion: string;
  salarioMinimo: number | null;
  salarioMaximo: number | null;
  moneda: string;
  vacantes: number | null;
  experiencia: string | null;
  horario: string | null;
  publicado: string;
  fechaLimite: string | null;
  requisitos: string[];
  beneficios: string[];
  whatsapp: string | null;
  destacado: boolean;
};

type FilaOferta = {
  id: string;
  negocio_slug: string;
  negocio: string;
  ubicacion: string;
  puesto: string;
  tipo: TipoEmpleo;
  modalidad: ModalidadEmpleo | null;
  descripcion: string;
  salario_minimo: number | null;
  salario_maximo: number | null;
  moneda: string;
  vacantes: number | null;
  experiencia: string | null;
  horario: string | null;
  publicado: string;
  fecha_limite: string | null;
  requisitos: string[];
  beneficios: string[];
  whatsapp: string | null;
  destacado: boolean;
};

export async function listarOfertasPublicas(): Promise<OfertaPublica[]> {
  const filas = await sql<FilaOferta[]>`
    select
      o.idofertaempleo as id,
      n.slug as negocio_slug,
      n.nombre as negocio,
      m.nombre || ', ' || p.nombreprovincia as ubicacion,
      o.puesto, o.tipo, o.modalidad,
      o.descripcionempleo as descripcion,
      o.salariominimo::float as salario_minimo,
      o.salariomaximo::float as salario_maximo,
      mo.codigo as moneda,
      o.vacantes, o.experiencia, o.horario, o.destacado,
      to_char(o.publicadoen, 'YYYY-MM-DD') as publicado,
      to_char(o.fechalimite, 'YYYY-MM-DD') as fecha_limite,
      coalesce((
        select json_agg(r.texto order by r.texto)
          from requisitoempleo r
         where r.ofertaempleoidofertaempleo = o.idofertaempleo
      ), '[]'::json) as requisitos,
      coalesce((
        select json_agg(b.texto order by b.texto)
          from beneficioempleo b
         where b.ofertaempleoidofertaempleo = o.idofertaempleo
      ), '[]'::json) as beneficios,
      n.whatsapp
      from ofertaempleo o
      join negocio n on n.idnegocio = o.negocioidnegocio
      join municipio m on m.idmunicipio = n.municipioidmunicipio
      join provincia p on p.idprovincia = m.provinciaidprovincia
      join moneda mo on mo.idmoneda = o.monedaidmoneda
     where o.activa = true
       and n.eliminadoen is null
       and n.suspendidoen is null
       and (o.fechalimite is null or o.fechalimite >= current_date)
     order by o.publicadoen desc, o.creadoen desc
     limit 200
  `;

  return filas.map((fila) => ({
    id: fila.id,
    negocioSlug: fila.negocio_slug,
    negocio: fila.negocio,
    ubicacion: fila.ubicacion,
    puesto: fila.puesto,
    tipo: fila.tipo,
    modalidad: fila.modalidad,
    descripcion: fila.descripcion,
    salarioMinimo: fila.salario_minimo,
    salarioMaximo: fila.salario_maximo,
    moneda: fila.moneda,
    vacantes: fila.vacantes,
    experiencia: fila.experiencia,
    horario: fila.horario,
    publicado: fila.publicado,
    fechaLimite: fila.fecha_limite,
    requisitos: fila.requisitos ?? [],
    beneficios: fila.beneficios ?? [],
    whatsapp: fila.whatsapp,
    destacado: fila.destacado,
  }));
}

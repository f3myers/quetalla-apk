import { randomUUID } from "node:crypto";
import { sql } from "@/server/database/client";

/**
 * Backend · servicios que ofrece un negocio.
 * Las escrituras filtran por `negocio.usuarioidusuario`, igual que productos.
 */

export type ServicioPropio = {
  id: string;
  negocioId: string;
  nombre: string;
  descripcion: string | null;
  precio: number | null;
  monedaId: string;
  moneda: string;
  duracionMinutos: number | null;
  descuento: number | null;
  destacado: boolean;
  disponible: boolean;
  categoriaId: string;
  categoria: string;
  grupo: string | null;
};

export type ServicioPublico = {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: number | null;
  moneda: string;
  duracionMinutos: number | null;
  descuento: number | null;
  destacado: boolean;
  categoria: string;
};

export type DatosServicio = {
  nombre: string;
  descripcion: string | null;
  precio: number | null;
  monedaId: string;
  duracionMinutos: number | null;
  descuento: number | null;
  destacado: boolean;
  disponible: boolean;
  categoriaId: string;
};

type FilaServicio = {
  idservicio: string;
  negocioidnegocio: string;
  nombre: string;
  descripcion: string | null;
  precio: number | null;
  moneda_id: string;
  moneda: string;
  duracionminutos: number | null;
  descuento: number | null;
  destacado: boolean;
  disponible: boolean;
  categoria_id: string;
  categoria: string;
  grupo: string | null;
  creadoen: Date;
};

const CAMPOS = sql`
  s.idservicio, s.negocioidnegocio, s.nombre, s.descripcion,
  s.precio::float as precio,
  m.idmoneda as moneda_id, m.codigo as moneda,
  s.duracionminutos, s.descuento, s.destacado, s.disponible, s.creadoen,
  c.idcategoriaservicio as categoria_id,
  c.nombrecategoriaservicio as categoria,
  c.grupo
`;

const DESDE = sql`
  from servicio s
  join negocio n on n.idnegocio = s.negocioidnegocio
  join moneda m on m.idmoneda = s.monedaidmoneda
  join categoriaservicio c on c.idcategoriaservicio = s.categoriaservicioidcategoriaservicio
`;

function mapear(fila: FilaServicio): ServicioPropio {
  return {
    id: fila.idservicio,
    negocioId: fila.negocioidnegocio,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    precio: fila.precio,
    monedaId: fila.moneda_id,
    moneda: fila.moneda,
    duracionMinutos: fila.duracionminutos,
    descuento: fila.descuento,
    destacado: fila.destacado,
    disponible: fila.disponible,
    categoriaId: fila.categoria_id,
    categoria: fila.categoria,
    grupo: fila.grupo,
  };
}

export async function listarServiciosDeNegocio(
  usuarioId: string,
  negocioId: string,
): Promise<ServicioPropio[]> {
  const filas = await sql<FilaServicio[]>`
    select ${CAMPOS}
    ${DESDE}
    where s.negocioidnegocio = ${negocioId}
      and n.usuarioidusuario = ${usuarioId}
      and n.eliminadoen is null
    order by s.nombre
    limit 200
  `;

  return filas.map(mapear);
}

/** Todos los servicios del usuario, para agruparlos por negocio en el panel. */
export async function listarServiciosDeUsuario(
  usuarioId: string,
): Promise<ServicioPropio[]> {
  const filas = await sql<FilaServicio[]>`
    select ${CAMPOS}
    ${DESDE}
    where n.usuarioidusuario = ${usuarioId}
      and n.eliminadoen is null
    order by s.nombre
    limit 500
  `;

  return filas.map(mapear);
}

/** Servicios que se muestran en la ficha pública del negocio. */
export async function listarServiciosPublicos(
  slug: string,
): Promise<ServicioPublico[]> {
  const filas = await sql<FilaServicio[]>`
    select ${CAMPOS}
    ${DESDE}
    where n.slug = ${slug}
      and n.eliminadoen is null
      and n.suspendidoen is null
      and s.disponible = true
    order by s.destacado desc, c.nombrecategoriaservicio, s.nombre
    limit 100
  `;

  return filas.map((fila) => ({
    id: fila.idservicio,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    precio: fila.precio,
    moneda: fila.moneda,
    duracionMinutos: fila.duracionminutos,
    descuento: fila.descuento,
    destacado: fila.destacado,
    categoria: fila.categoria,
  }));
}

export type ServicioCatalogo = ServicioPublico & {
  negocio: string;
  negocioSlug: string;
  ubicacion: string;
  /** Fecha de publicación: permite ordenar de más reciente a más antiguo. */
  creadoEn: string;
};

type FilaServicioCatalogo = FilaServicio & {
  negocio: string;
  negocio_slug: string;
  ubicacion: string;
};

/** Escaparate público: servicios disponibles de todos los negocios activos. */
export async function listarCatalogoServicios(
  q?: string,
  limit = 40,
): Promise<ServicioCatalogo[]> {
  const patron = q?.trim() ? `%${q.trim()}%` : null;
  const tope = Math.min(Math.max(Math.trunc(limit) || 40, 1), 120);

  const filas = await sql<FilaServicioCatalogo[]>`
    select ${CAMPOS},
           n.nombre as negocio,
           n.slug as negocio_slug,
           mu.nombre || ', ' || pr.nombreprovincia as ubicacion
    ${DESDE}
    join municipio mu on mu.idmunicipio = n.municipioidmunicipio
    join provincia pr on pr.idprovincia = mu.provinciaidprovincia
    where n.eliminadoen is null
      and n.suspendidoen is null
      and s.disponible = true
      ${
        patron
          ? sql`and (s.nombre ilike ${patron} or c.nombrecategoriaservicio ilike ${patron})`
          : sql``
      }
    order by s.destacado desc, s.nombre
    limit ${tope}
  `;

  return filas.map((fila) => ({
    id: fila.idservicio,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    precio: fila.precio,
    moneda: fila.moneda,
    duracionMinutos: fila.duracionminutos,
    descuento: fila.descuento,
    destacado: fila.destacado,
    categoria: fila.categoria,
    negocio: fila.negocio,
    negocioSlug: fila.negocio_slug,
    ubicacion: fila.ubicacion,
    creadoEn: fila.creadoen.toISOString(),
  }));
}

export async function crearServicio(
  usuarioId: string,
  negocioId: string,
  datos: DatosServicio,
): Promise<ServicioPropio | null> {
  const negocio = await sql<{ idnegocio: string }[]>`
    select idnegocio
      from negocio
     where idnegocio = ${negocioId}
       and usuarioidusuario = ${usuarioId}
       and eliminadoen is null
       and suspendidoen is null
     limit 1
  `;

  if (!negocio[0]) return null;

  const id = randomUUID();

  await sql`
    insert into servicio (
      idservicio, nombre, descripcion, precio, duracionminutos, descuento,
      destacado, disponible, negocioidnegocio, monedaidmoneda,
      categoriaservicioidcategoriaservicio
    ) values (
      ${id}, ${datos.nombre}, ${datos.descripcion}, ${datos.precio},
      ${datos.duracionMinutos}, ${datos.descuento}, ${datos.destacado},
      ${datos.disponible}, ${negocioId}, ${datos.monedaId}, ${datos.categoriaId}
    )
  `;

  const filas = await sql<FilaServicio[]>`
    select ${CAMPOS}
    ${DESDE}
    where s.idservicio = ${id}
    limit 1
  `;

  return filas[0] ? mapear(filas[0]) : null;
}

export async function actualizarServicio(
  usuarioId: string,
  servicioId: string,
  datos: DatosServicio,
): Promise<ServicioPropio | null> {
  const filas = await sql<{ idservicio: string }[]>`
    update servicio s
       set nombre = ${datos.nombre},
           descripcion = ${datos.descripcion},
           precio = ${datos.precio},
           duracionminutos = ${datos.duracionMinutos},
           descuento = ${datos.descuento},
           destacado = ${datos.destacado},
           disponible = ${datos.disponible},
           monedaidmoneda = ${datos.monedaId},
           categoriaservicioidcategoriaservicio = ${datos.categoriaId},
           actualizadoen = now()
      from negocio n
     where s.idservicio = ${servicioId}
       and s.negocioidnegocio = n.idnegocio
       and n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and n.suspendidoen is null
    returning s.idservicio
  `;

  if (!filas[0]) return null;

  const actualizado = await sql<FilaServicio[]>`
    select ${CAMPOS}
    ${DESDE}
    where s.idservicio = ${servicioId}
    limit 1
  `;

  return actualizado[0] ? mapear(actualizado[0]) : null;
}

export async function cambiarDisponibleServicio(
  usuarioId: string,
  servicioId: string,
  disponible: boolean,
): Promise<boolean> {
  const filas = await sql<{ idservicio: string }[]>`
    update servicio s
       set disponible = ${disponible}, actualizadoen = now()
      from negocio n
     where s.idservicio = ${servicioId}
       and s.negocioidnegocio = n.idnegocio
       and n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and n.suspendidoen is null
    returning s.idservicio
  `;

  return filas.length > 0;
}

export async function eliminarServicio(
  usuarioId: string,
  servicioId: string,
): Promise<boolean> {
  const filas = await sql<{ idservicio: string }[]>`
    delete from servicio s
     using negocio n
     where s.idservicio = ${servicioId}
       and s.negocioidnegocio = n.idnegocio
       and n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and n.suspendidoen is null
    returning s.idservicio
  `;

  return filas.length > 0;
}

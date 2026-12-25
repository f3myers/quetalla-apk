import { randomUUID } from "node:crypto";
import { sql } from "@/server/database/client";
import { borrarImagenSiNoSeUsa } from "@/server/uploads";
import type { EstadoProducto } from "@/shared/types/product";

/**
 * Backend · productos del catálogo.
 * Las escrituras filtran por `negocio.usuarioidusuario`: la pertenencia se
 * comprueba siempre en el servidor, nunca con un id que llegue del cliente.
 */

export type Producto = {
  id: string;
  /** Fecha de alta; la usa Explorar para ordenar por recientes. */
  creadoEn: string;
  nombre: string;
  descripcion: string;
  precio: number;
  descuento: number | null;
  estado: EstadoProducto;
  imagen: string | null;
  categoriaId: string;
  categoria: string;
  monedaId: string;
  moneda: string;
};

export type DatosProducto = {
  nombre: string;
  descripcion: string;
  precio: number;
  descuento: number | null;
  categoriaId: string;
  monedaId: string;
  estado: EstadoProducto;
  imagen: string | null;
};

type FilaProducto = {
  idproducto: string;
  creadoen: Date;
  nombreproducto: string;
  descripcionproducto: string;
  precio: number;
  descuento: number | null;
  estado: EstadoProducto;
  imagen: string | null;
  categoria_id: string;
  categoria: string;
  moneda_id: string;
  moneda: string;
};

const CAMPOS = sql`
  p.idproducto, p.nombreproducto, p.descripcionproducto,
  p.precio::float as precio, p.descuento, p.estado, p.imagenurl as imagen,
  p.creadoen,
  c.idcategoriaproducto as categoria_id,
  c.nombrecategoriaproducto as categoria,
  m.idmoneda as moneda_id, m.codigo as moneda
`;

const DESDE = sql`
  from producto p
  join negocio n on n.idnegocio = p.negocioidnegocio
  join categoriaproducto c on c.idcategoriaproducto = p.categoriaproductoidcategoriaproducto
  join moneda m on m.idmoneda = p.monedaidmoneda
`;

function mapear(fila: FilaProducto): Producto {
  return {
    id: fila.idproducto,
    creadoEn: fila.creadoen.toISOString(),
    nombre: fila.nombreproducto,
    descripcion: fila.descripcionproducto,
    precio: fila.precio,
    descuento: fila.descuento,
    estado: fila.estado,
    imagen: fila.imagen,
    categoriaId: fila.categoria_id,
    categoria: fila.categoria,
    monedaId: fila.moneda_id,
    moneda: fila.moneda,
  };
}

/** Catálogo visible en la ficha: lo pedible primero y la vitrina al final. */
export async function listarProductosPublicos(slug: string): Promise<Producto[]> {
  const filas = await sql<FilaProducto[]>`
    select ${CAMPOS}
    ${DESDE}
    where n.slug = ${slug}
      and n.eliminadoen is null
      and n.suspendidoen is null
    order by case p.estado
               when 'disponible' then 0
               when 'encargo' then 1
               when 'vitrina' then 2
               else 3
             end,
             p.nombreproducto
    limit 200
  `;

  return filas.map(mapear);
}

export type ProductoCatalogo = Producto & {
  slug: string;
  negocio: string;
  negocioSlug: string;
  ubicacion: string;
  destacado: boolean;
};

type FilaProductoCatalogo = FilaProducto & {
  negocio: string;
  negocio_slug: string;
  ubicacion: string;
  destacado: boolean;
};

/**
 * Escaparate público: productos de todos los negocios activos.
 * Lo usa la app móvil para Inicio y Explorar sin encadenar peticiones.
 */
export async function listarCatalogoProductos(
  q?: string,
  limit = 40,
): Promise<ProductoCatalogo[]> {
  const patron = q?.trim() ? `%${q.trim()}%` : null;
  const tope = Math.min(Math.max(Math.trunc(limit) || 40, 1), 120);

  const filas = await sql<FilaProductoCatalogo[]>`
    select ${CAMPOS},
           n.nombre as negocio,
           n.slug as negocio_slug,
           n.destacado,
           mu.nombre || ', ' || pr.nombreprovincia as ubicacion
    ${DESDE}
    join municipio mu on mu.idmunicipio = n.municipioidmunicipio
    join provincia pr on pr.idprovincia = mu.provinciaidprovincia
    where n.eliminadoen is null
      and n.suspendidoen is null
      ${
        patron
          ? sql`and (p.nombreproducto ilike ${patron} or c.nombrecategoriaproducto ilike ${patron})`
          : sql``
      }
    order by case p.estado when 'disponible' then 0 when 'encargo' then 1 else 2 end,
             n.destacado desc,
             p.nombreproducto
    limit ${tope}
  `;

  return filas.map((fila) => ({
    ...mapear(fila),
    slug: fila.idproducto,
    negocio: fila.negocio,
    negocioSlug: fila.negocio_slug,
    ubicacion: fila.ubicacion,
    destacado: fila.destacado,
  }));
}

export async function listarProductosDeNegocio(
  usuarioId: string,
  negocioId: string,
): Promise<Producto[]> {
  const filas = await sql<FilaProducto[]>`
    select ${CAMPOS}
    ${DESDE}
    where p.negocioidnegocio = ${negocioId}
      and n.usuarioidusuario = ${usuarioId}
      and n.eliminadoen is null
    order by p.nombreproducto
    limit 200
  `;

  return filas.map(mapear);
}

export async function crearProducto(
  usuarioId: string,
  negocioId: string,
  datos: DatosProducto,
): Promise<Producto | null> {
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
    insert into producto (
      idproducto, nombreproducto, descripcionproducto, precio, descuento,
      negocioidnegocio, categoriaproductoidcategoriaproducto,
      monedaidmoneda, estado, imagenurl
    ) values (
      ${id}, ${datos.nombre}, ${datos.descripcion}, ${datos.precio}, ${datos.descuento},
      ${negocioId}, ${datos.categoriaId},
      ${datos.monedaId}, ${datos.estado}, ${datos.imagen}
    )
  `;

  const filas = await sql<FilaProducto[]>`
    select ${CAMPOS}
    ${DESDE}
    where p.idproducto = ${id}
    limit 1
  `;

  return filas[0] ? mapear(filas[0]) : null;
}

export async function actualizarProducto(
  usuarioId: string,
  productoId: string,
  datos: DatosProducto,
): Promise<Producto | null> {
  const previas = await sql<{ imagen: string | null }[]>`
    select p.imagenurl as imagen
      from producto p
      join negocio n on n.idnegocio = p.negocioidnegocio
     where p.idproducto = ${productoId}
       and n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and n.suspendidoen is null
     limit 1
  `;

  const filas = await sql<{ idproducto: string }[]>`
    update producto p
       set nombreproducto = ${datos.nombre},
           descripcionproducto = ${datos.descripcion},
           precio = ${datos.precio},
           descuento = ${datos.descuento},
           categoriaproductoidcategoriaproducto = ${datos.categoriaId},
           monedaidmoneda = ${datos.monedaId},
           estado = ${datos.estado},
           imagenurl = ${datos.imagen}
      from negocio n
     where p.idproducto = ${productoId}
       and n.idnegocio = p.negocioidnegocio
       and n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and n.suspendidoen is null
    returning p.idproducto
  `;

  if (!filas[0]) return null;

  const anterior = previas[0]?.imagen ?? null;

  if (anterior && anterior !== datos.imagen) {
    await borrarImagenSiNoSeUsa(anterior);
  }

  const actualizado = await sql<FilaProducto[]>`
    select ${CAMPOS}
    ${DESDE}
    where p.idproducto = ${productoId}
    limit 1
  `;

  return actualizado[0] ? mapear(actualizado[0]) : null;
}

export async function actualizarEstadoProducto(
  usuarioId: string,
  productoId: string,
  estado: EstadoProducto,
): Promise<boolean> {
  const filas = await sql<{ idproducto: string }[]>`
    update producto p
       set estado = ${estado}
      from negocio n
     where p.idproducto = ${productoId}
       and n.idnegocio = p.negocioidnegocio
       and n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and n.suspendidoen is null
    returning p.idproducto
  `;

  return filas.length > 0;
}

export async function eliminarProducto(
  usuarioId: string,
  productoId: string,
): Promise<boolean> {
  const filas = await sql<{ idproducto: string; imagen: string | null }[]>`
    delete from producto p
     using negocio n
     where p.idproducto = ${productoId}
       and n.idnegocio = p.negocioidnegocio
       and n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and n.suspendidoen is null
    returning p.idproducto, p.imagenurl as imagen
  `;

  const fila = filas[0];

  if (!fila) return false;

  await borrarImagenSiNoSeUsa(fila.imagen);

  return true;
}

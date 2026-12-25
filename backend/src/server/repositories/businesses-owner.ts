import { randomUUID } from "node:crypto";
import { sql } from "@/server/database/client";
import type { TipoNegocio } from "@/shared/types/business";

export type NegocioPropio = {
  id: string;
  nombre: string;
  slug: string;
  tipo: TipoNegocio;
  direccion: string;
  municipio: string;
  descripcionCorta: string;
  /** Primera portada cargada; sirve de miniatura en el panel. */
  portada: string | null;
  estadoVerificacion: "pendiente" | "verificado" | "rechazado";
  verificado: boolean;
  motivoRechazo: string | null;
  /** `true` si la administración lo ocultó temporalmente. */
  suspendido: boolean;
  motivoSuspension: string | null;
  creadoEn: string;
};

export type DatosNegocio = {
  nombre: string;
  tipo: TipoNegocio;
  descripcionCorta: string;
  descripcion: string;
  direccion: string;
  telefono: string;
  whatsapp: string;
  correo: string;
  municipioId: string;
  sitioWeb: string | null;
  instagram: string | null;
  facebook: string | null;
};

export async function listarNegociosDeUsuario(
  usuarioId: string,
): Promise<NegocioPropio[]> {
  const rows = await sql<{
    idnegocio: string;
    nombre: string;
    slug: string;
    tipo: TipoNegocio;
    direccion: string;
    municipio: string;
    descripcioncorta: string;
    portada: string | null;
    estadoverificacion: NegocioPropio["estadoVerificacion"];
    verificado: boolean;
    motivorechazo: string | null;
    suspendido: boolean;
    motivosuspension: string | null;
    creadoen: Date;
  }[]>`
    select
      n.idnegocio, n.nombre, n.slug, n.tipo, n.direccion,
      n.descripcioncorta,
      mu.nombre as municipio,
      n.estadoverificacion, n.verificado, n.motivorechazo,
      n.suspendidoen is not null as suspendido, n.motivosuspension,
      n.creadoen,
      (
        select i.url
          from imagennegocio i
         where i.negocioidnegocio = n.idnegocio
           and i.tipo = 'portada'
         order by i.orden
         limit 1
      ) as portada
    from negocio n
    join municipio mu on mu.idmunicipio = n.municipioidmunicipio
    where n.usuarioidusuario = ${usuarioId}
      and n.eliminadoen is null
    order by n.creadoen desc
  `;

  return rows.map((row) => ({
    id: row.idnegocio,
    nombre: row.nombre,
    slug: row.slug,
    tipo: row.tipo,
    direccion: row.direccion,
    municipio: row.municipio,
    descripcionCorta: row.descripcioncorta,
    portada: row.portada,
    estadoVerificacion: row.estadoverificacion,
    verificado: row.verificado,
    motivoRechazo: row.motivorechazo,
    suspendido: row.suspendido,
    motivoSuspension: row.motivosuspension,
    creadoEn: row.creadoen.toISOString(),
  }));
}

/** El correo es único global en la base, también para negocios retirados. */
export async function existeCorreoNegocio(
  correo: string,
  exceptoId?: string,
): Promise<boolean> {
  const normalizado = correo.trim().toLowerCase();

  const rows = exceptoId
    ? await sql<{ idnegocio: string }[]>`
        select idnegocio from public.negocio
         where lower(correo) = ${normalizado}
           and idnegocio <> ${exceptoId}
         limit 1
      `
    : await sql<{ idnegocio: string }[]>`
        select idnegocio from public.negocio
         where lower(correo) = ${normalizado}
         limit 1
      `;

  return Boolean(rows[0]);
}

function generarSlug(nombre: string): string {
  const base = nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return `${base || "negocio"}-${randomUUID().slice(0, 6)}`;
}

export async function crearNegocio(
  usuarioId: string,
  datos: DatosNegocio,
): Promise<{ id: string; slug: string }> {
  const id = randomUUID();
  const slug = generarSlug(datos.nombre);

  await sql`
    insert into public.negocio (
      idnegocio, slug, nombre, tipo, descripcioncorta, descripcion,
      direccion, telefono, whatsapp, correo,
      sitioweb, instagram, facebook,
      municipioidmunicipio, usuarioidusuario, estadoverificacion
    ) values (
      ${id}, ${slug}, ${datos.nombre}, ${datos.tipo},
      ${datos.descripcionCorta}, ${datos.descripcion},
      ${datos.direccion}, ${datos.telefono}, ${datos.whatsapp}, ${datos.correo},
      ${datos.sitioWeb}, ${datos.instagram}, ${datos.facebook},
      ${datos.municipioId}, ${usuarioId}, 'pendiente'
    )
  `;

  return { id, slug };
}

/**
 * Guarda los datos de un negocio. Con `usuarioId` exige que sea su dueño y
 * que no esté suspendido; sin él, solo lo usa la administración.
 */
async function guardarDatosNegocio(
  negocioId: string,
  datos: DatosNegocio,
  usuarioId: string | null,
): Promise<boolean> {
  const filtroDueno = usuarioId
    ? sql`and usuarioidusuario = ${usuarioId}`
    : sql``;
  const filtroEliminado = usuarioId
    ? sql`and eliminadoen is null and suspendidoen is null`
    : sql``;

  const rows = await sql<{ idnegocio: string }[]>`
    update public.negocio
       set nombre = ${datos.nombre},
           tipo = ${datos.tipo},
           descripcioncorta = ${datos.descripcionCorta},
           descripcion = ${datos.descripcion},
           direccion = ${datos.direccion},
           telefono = ${datos.telefono},
           whatsapp = ${datos.whatsapp},
           correo = ${datos.correo},
           sitioweb = ${datos.sitioWeb},
           instagram = ${datos.instagram},
           facebook = ${datos.facebook},
           municipioidmunicipio = ${datos.municipioId},
           actualizadoen = now()
     where idnegocio = ${negocioId}
       ${filtroDueno}
       ${filtroEliminado}
    returning idnegocio
  `;

  return Boolean(rows[0]);
}

export async function actualizarNegocio(
  usuarioId: string,
  negocioId: string,
  datos: DatosNegocio,
): Promise<boolean> {
  return guardarDatosNegocio(negocioId, datos, usuarioId);
}

/** Edición desde el panel: no exige dueño ni negocio activo. */
export async function actualizarNegocioPorAdmin(
  negocioId: string,
  datos: DatosNegocio,
): Promise<boolean> {
  return guardarDatosNegocio(negocioId, datos, null);
}

/** Oculta o vuelve a mostrar un negocio. Devuelve su dueño para avisarle. */
export async function cambiarSuspensionNegocio(
  negocioId: string,
  suspendido: boolean,
  actorId: string,
  motivo: string | null,
): Promise<{ duenoId: string; nombre: string } | null> {
  const rows = await sql<
    { usuarioidusuario: string; nombre: string }[]
  >`
    update negocio
       set suspendidoen = case when ${suspendido} then now() else null end,
           suspendidopor = case when ${suspendido} then ${actorId}::uuid else null end,
           motivosuspension = case when ${suspendido} then ${motivo} else null end,
           actualizadoen = now()
     where idnegocio = ${negocioId}
       and eliminadoen is null
    returning usuarioidusuario, nombre
  `;

  const row = rows[0];

  return row
    ? { duenoId: row.usuarioidusuario, nombre: row.nombre }
    : null;
}

/** Borrado lógico: los pedidos y reseñas históricos siguen referenciándolo. */
export async function eliminarNegocio(
  usuarioId: string,
  negocioId: string,
): Promise<boolean> {
  const rows = await sql<{ idnegocio: string }[]>`
    update public.negocio
       set eliminadoen = now(), actualizadoen = now()
     where idnegocio = ${negocioId}
       and usuarioidusuario = ${usuarioId}
       and eliminadoen is null
       and suspendidoen is null
    returning idnegocio
  `;

  return Boolean(rows[0]);
}

export type NegocioConDatos = DatosNegocio & {
  id: string;
  slug: string;
  municipio: string;
  estadoVerificacion: NegocioPropio["estadoVerificacion"];
  portada: string | null;
  suspendido: boolean;
  motivoSuspension: string | null;
  duenoId: string;
};

/**
 * Busca un negocio por id. Con `usuarioId` exige dueño; el dueño puede ver
 * los suspendidos, pero no editarlos.
 */
async function buscarNegocio(
  negocioId: string,
  usuarioId: string | null,
): Promise<NegocioConDatos | null> {
  const filtroDueno = usuarioId
    ? sql`and n.usuarioidusuario = ${usuarioId}`
    : sql``;
  const filtroEliminado = usuarioId ? sql`and n.eliminadoen is null` : sql``;

  const rows = await sql<{
    idnegocio: string;
    slug: string;
    nombre: string;
    tipo: TipoNegocio;
    descripcioncorta: string;
    descripcion: string;
    direccion: string;
    telefono: string;
    whatsapp: string;
    correo: string;
    municipioidmunicipio: string;
    municipio: string;
    estadoverificacion: NegocioPropio["estadoVerificacion"];
    sitioweb: string | null;
    instagram: string | null;
    facebook: string | null;
    portada: string | null;
    suspendido: boolean;
    motivosuspension: string | null;
    usuarioidusuario: string;
  }[]>`
    select n.idnegocio, n.slug, n.nombre, n.tipo, n.descripcioncorta,
           n.descripcion, n.direccion, n.telefono, n.whatsapp, n.correo,
           n.municipioidmunicipio, mu.nombre as municipio,
           n.estadoverificacion, n.sitioweb, n.instagram, n.facebook,
           n.usuarioidusuario,
           n.suspendidoen is not null as suspendido, n.motivosuspension,
           (
             select i.url
               from imagennegocio i
              where i.negocioidnegocio = n.idnegocio
                and i.tipo = 'portada'
              order by i.orden
              limit 1
           ) as portada
      from negocio n
      join municipio mu on mu.idmunicipio = n.municipioidmunicipio
     where n.idnegocio = ${negocioId}
       ${filtroDueno}
       ${filtroEliminado}
     limit 1
  `;

  const row = rows[0];

  return row
    ? {
        id: row.idnegocio,
        slug: row.slug,
        municipio: row.municipio,
        estadoVerificacion: row.estadoverificacion,
        nombre: row.nombre,
        tipo: row.tipo,
        descripcionCorta: row.descripcioncorta,
        descripcion: row.descripcion,
        direccion: row.direccion,
        telefono: row.telefono,
        whatsapp: row.whatsapp,
        correo: row.correo,
        municipioId: row.municipioidmunicipio,
        sitioWeb: row.sitioweb,
        instagram: row.instagram,
        facebook: row.facebook,
        portada: row.portada,
        suspendido: row.suspendido,
        motivoSuspension: row.motivosuspension,
        duenoId: row.usuarioidusuario,
      }
    : null;
}

export async function findNegocioDeUsuario(
  usuarioId: string,
  negocioId: string,
): Promise<NegocioConDatos | null> {
  return buscarNegocio(negocioId, usuarioId);
}

/** Datos completos para el formulario de edición del panel. */
export async function findNegocioAdmin(
  negocioId: string,
): Promise<NegocioConDatos | null> {
  return buscarNegocio(negocioId, null);
}

/**
 * La portada vive en `imagennegocio`: se reemplaza la anterior del negocio y
 * la nueva va al final del orden para no chocar con la galería existente.
 * Devuelve `false` si el negocio no es del usuario.
 */
export async function guardarPortadaNegocio(
  usuarioId: string,
  negocioId: string,
  url: string | null,
): Promise<{ actualizada: boolean; anteriores: string[] }> {
  const dueno = await sql<{ idnegocio: string }[]>`
    select idnegocio
      from negocio
     where idnegocio = ${negocioId}
       and usuarioidusuario = ${usuarioId}
       and eliminadoen is null
       and suspendidoen is null
     limit 1
  `;

  if (!dueno[0]) return { actualizada: false, anteriores: [] };

  const previas = await sql<{ url: string }[]>`
    select url
      from imagennegocio
     where negocioidnegocio = ${negocioId}
       and tipo = 'portada'
  `;

  await sql`
    delete from imagennegocio
     where negocioidnegocio = ${negocioId}
       and tipo = 'portada'
  `;

  if (url) {
    const orden = await sql<{ siguiente: number }[]>`
      select coalesce(max(orden), -1) + 1 as siguiente
        from imagennegocio
       where negocioidnegocio = ${negocioId}
    `;

    await sql`
      insert into imagennegocio (idimagennegocio, negocioidnegocio, url, tipo, orden)
      values (${randomUUID()}, ${negocioId}, ${url}, 'portada', ${orden[0]?.siguiente ?? 0})
    `;
  }

  return { actualizada: true, anteriores: previas.map((fila) => fila.url) };
}

import { sql } from "@/server/database/client";

/** Slugs favoritos del usuario, separados por tipo. */
export type Favoritos = {
  negocios: string[];
  productos: string[];
};

export async function listarFavoritos(usuarioId: string): Promise<Favoritos> {
  const [negocios, productos] = await Promise.all([
    sql<{ slug: string }[]>`
      select n.slug
        from favorito f
        join negocio n on n.idnegocio = f.negocioidnegocio
               where f.usuarioidusuario = ${usuarioId}
          and n.eliminadoen is null
          and n.suspendidoen is null
       order by f.creadoen desc
    `,
    sql<{ productoslug: string }[]>`
      select productoslug
        from favoritoproducto
       where usuarioidusuario = ${usuarioId}
       order by creadoen desc
    `,
  ]);

  return {
    negocios: negocios.map((fila) => fila.slug),
    productos: productos.map((fila) => fila.productoslug),
  };
}

/**
 * Añade o quita un negocio de favoritos y devuelve el estado nuevo.
 * `null` si el negocio no existe.
 */
export async function alternarFavoritoNegocio(
  usuarioId: string,
  slug: string,
): Promise<boolean | null> {
  const [negocio] = await sql<{ idnegocio: string }[]>`
    select idnegocio
      from negocio
     where slug = ${slug}
       and eliminadoen is null
       and suspendidoen is null
     limit 1
  `;

  if (!negocio) return null;

  const quitados = await sql<{ idfavorito: string }[]>`
    delete from favorito
     where usuarioidusuario = ${usuarioId}
       and negocioidnegocio = ${negocio.idnegocio}
    returning idfavorito
  `;

  if (quitados.length > 0) return false;

  await sql`
    insert into favorito (idfavorito, usuarioidusuario, negocioidnegocio)
    values (gen_random_uuid(), ${usuarioId}, ${negocio.idnegocio})
    on conflict (usuarioidusuario, negocioidnegocio) do nothing
  `;

  return true;
}

/** Añade o quita un producto por slug y devuelve el estado nuevo. */
export async function alternarFavoritoProducto(
  usuarioId: string,
  slug: string,
): Promise<boolean> {
  const quitados = await sql<{ idfavoritoproducto: string }[]>`
    delete from favoritoproducto
     where usuarioidusuario = ${usuarioId}
       and productoslug = ${slug}
    returning idfavoritoproducto
  `;

  if (quitados.length > 0) return false;

  await sql`
    insert into favoritoproducto (usuarioidusuario, productoslug)
    values (${usuarioId}, ${slug})
    on conflict (usuarioidusuario, productoslug) do nothing
  `;

  return true;
}

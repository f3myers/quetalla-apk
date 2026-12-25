import { sql } from "@/server/database/client";
import { ApiError } from "@/server/http";
import { borrarUsuarioAuth } from "@/server/supabase-admin";
import { borrarImagenSiNoSeUsa } from "@/server/uploads";
import type { UsuarioSesion } from "@/shared/types/roles";

const ESTADOS_ABIERTOS = sql`('pendiente', 'asignado', 'preparando', 'recogido', 'en_camino')`;

/**
 * Elimina la cuenta y sus datos personales.
 *
 * Los pedidos ya cerrados se conservan sin nombre, correo, teléfono ni
 * dirección, porque hacen falta para la contabilidad y los reclamos. Los
 * negocios con historial se ocultan y se anonimizan; los demás datos se borran.
 *
 * La identidad de Supabase se borra dentro de la misma transacción. Si falla,
 * no se guarda ningún cambio en la base.
 */
export async function eliminarCuenta(usuario: UsuarioSesion): Promise<void> {
  const imagenes: string[] = [];

  await sql.begin(async (tx) => {
    const [compras] = await tx<{ total: number }[]>`
      select count(*)::int as total
        from public.pedido
       where usuarioidusuario = ${usuario.id}
         and estado in ${ESTADOS_ABIERTOS}
    `;

    if (compras.total > 0) {
      throw new ApiError(
        409,
        "pedidos_activos",
        "Tienes pedidos en curso. Termínalos o cancélalos antes de eliminar la cuenta.",
      );
    }

    const [repartos] = await tx<{ total: number }[]>`
      select count(*)::int as total
        from public.mensajeria me
        join public.mensajero m on m.idmensajero = me.mensajeroidmensajero
        join public.pedido p on p.idpedido = me.pedidoidpedido
       where m.usuarioidusuario = ${usuario.id}
         and p.estado in ${ESTADOS_ABIERTOS}
    `;

    if (repartos.total > 0) {
      throw new ApiError(
        409,
        "repartos_activos",
        "Tienes repartos en curso. Termínalos antes de eliminar la cuenta.",
      );
    }

    const [ventas] = await tx<{ total: number }[]>`
      select count(*)::int as total
        from public.pedidoitem pi
        join public.negocio n on n.idnegocio = pi.negocioidnegocio
        join public.pedido p on p.idpedido = pi.pedidoidpedido
       where n.usuarioidusuario = ${usuario.id}
         and p.estado in ${ESTADOS_ABIERTOS}
    `;

    if (ventas.total > 0) {
      throw new ApiError(
        409,
        "ventas_activas",
        "Tienes ventas en curso. Termínalas o cancélalas antes de eliminar la cuenta.",
      );
    }

    // Imágenes que quedarán sin dueño; se borran del disco al confirmar.
    const imagenesNegocio = await tx<{ url: string }[]>`
      select i.url
        from public.imagennegocio i
        join public.negocio n on n.idnegocio = i.negocioidnegocio
       where n.usuarioidusuario = ${usuario.id}
    `;

    const imagenesProducto = await tx<{ url: string | null }[]>`
      select p.imagenurl as url
        from public.producto p
        join public.negocio n on n.idnegocio = p.negocioidnegocio
       where n.usuarioidusuario = ${usuario.id}
      union
      select i.url
        from public.imagenproducto i
        join public.producto p on p.idproducto = i.productoidproducto
        join public.negocio n on n.idnegocio = p.negocioidnegocio
       where n.usuarioidusuario = ${usuario.id}
    `;

    const imagenesEvento = await tx<{ url: string }[]>`
      select i.url
        from public.imagenevento i
        join public.evento e on e.idevento = i.eventoidevento
        join public.negocio n on n.idnegocio = e.negocioidnegocio
       where n.usuarioidusuario = ${usuario.id}
    `;

    imagenes.push(
      ...(usuario.avatar ? [usuario.avatar] : []),
      ...imagenesNegocio.map((fila) => fila.url),
      ...imagenesProducto.flatMap((fila) => (fila.url ? [fila.url] : [])),
      ...imagenesEvento.map((fila) => fila.url),
    );

    // Datos personales que cuelgan de la cuenta.
    await tx`
      delete from public.carritoitem
       where carritoidcarrito in (
         select idcarrito from public.carrito
          where usuarioidusuario = ${usuario.id}
       )
    `;
    await tx`delete from public.carrito where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.favoritoproducto where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.favorito where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.seguidornegocio where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.visitanegocio where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.notificacion where usuarioidusuario = ${usuario.id}`;

    // Reseñas: se borran y se recalcula la valoración de cada negocio afectado.
    const afectados = await tx<{ id: string }[]>`
      select distinct negocioidnegocio as id
        from public.resena
       where usuarioidusuario = ${usuario.id}
    `;

    await tx`delete from public.resena where usuarioidusuario = ${usuario.id}`;

    for (const negocio of afectados) {
      await tx`
        update public.negocio n
           set valoracionpromedio = coalesce((
                 select avg(r.valoracion)
                   from public.resena r
                  where r.negocioidnegocio = ${negocio.id}
               ), 0),
               totalresenas = (
                 select count(*)::int
                   from public.resena r
                  where r.negocioidnegocio = ${negocio.id}
               ),
               actualizadoen = now()
         where n.idnegocio = ${negocio.id}
      `;
    }

    // Pedidos: se conserva el registro económico, sin datos del cliente.
    await tx`
      update public.pedido
         set direccionusuarioiddireccionusuario = null
       where direccionusuarioiddireccionusuario in (
         select iddireccionusuario
           from public.direccionusuario
          where usuarioidusuario = ${usuario.id}
       )
    `;

    await tx`
      update public.pedido
         set usuarioidusuario = null,
             contactonombre = 'Cliente eliminado',
             contactocorreo = 'eliminado@quetalla.invalid',
             contactotelefono = '00000000',
             direccionentrega = null,
             referenciaentrega = null,
             observaciones = null,
             canceladopor = case
               when canceladopor = ${usuario.id} then null
               else canceladopor
             end
       where usuarioidusuario = ${usuario.id}
    `;

    await tx`
      update public.pedidohistorial
         set usuarioidusuario = null
       where usuarioidusuario = ${usuario.id}
    `;

    await tx`
      update public.repartehistorial
         set usuarioidusuario = null
       where usuarioidusuario = ${usuario.id}
    `;

    // Negocios: se ocultan y se anonimizan para no romper el historial de pedidos.
    await tx`
      delete from public.imagenevento
       where eventoidevento in (
         select e.idevento
           from public.evento e
           join public.negocio n on n.idnegocio = e.negocioidnegocio
          where n.usuarioidusuario = ${usuario.id}
       )
    `;

    await tx`
      delete from public.imagenproducto
       where productoidproducto in (
         select p.idproducto
           from public.producto p
           join public.negocio n on n.idnegocio = p.negocioidnegocio
          where n.usuarioidusuario = ${usuario.id}
       )
    `;

    await tx`
      delete from public.imagennegocio
       where negocioidnegocio in (
         select idnegocio from public.negocio
          where usuarioidusuario = ${usuario.id}
       )
    `;

    await tx`
      update public.producto p
         set imagenurl = null
        from public.negocio n
       where p.negocioidnegocio = n.idnegocio
         and n.usuarioidusuario = ${usuario.id}
    `;

    // Los campos vacíos no cumplen los `check` de la tabla: se usan valores
    // válidos y sin datos personales.
    await tx`
      update public.negocio
         set usuarioidusuario = null,
             nombre = 'Negocio eliminado',
             slug = 'eliminado-' || replace(idnegocio::text, '-', ''),
             descripcioncorta = 'Negocio eliminado',
             descripcion = 'Este negocio fue eliminado y sus datos ya no están disponibles.',
             direccion = 'Dirección eliminada',
             telefono = '00000000',
             whatsapp = '00000000',
             correo = 'eliminado-' || replace(idnegocio::text, '-', '') || '@quetalla.invalid',
             sitioweb = null,
             facebook = null,
             instagram = null,
             telegram = null,
             latitud = null,
             longitud = null,
             verificadopor = null,
             suspendidopor = null,
             eliminadoen = coalesce(eliminadoen, now()),
             actualizadoen = now()
       where usuarioidusuario = ${usuario.id}
    `;

    // Reparto: el historial queda sin vínculo con la cuenta.
    await tx`
      update public.mensajeria me
         set mensajeroidmensajero = null
        from public.mensajero m
       where me.mensajeroidmensajero = m.idmensajero
         and m.usuarioidusuario = ${usuario.id}
    `;

    await tx`delete from public.mensajero where usuarioidusuario = ${usuario.id}`;

    // Referencias de administración o auditoría.
    await tx`
      update public.municipio
         set mensajeriaactivadapor = null
       where mensajeriaactivadapor = ${usuario.id}
    `;

    await tx`
      update public.negocio
         set verificadopor = null
       where verificadopor = ${usuario.id}
    `;

    await tx`
      update public.negocio
         set suspendidopor = null
       where suspendidopor = ${usuario.id}
    `;

    await tx`
      update public.usuariorol
         set otorgadopor = null
       where otorgadopor = ${usuario.id}
    `;

    await tx`
      update public.suscripcion
         set asignadapor = null
       where asignadapor = ${usuario.id}
    `;

    await tx`
      update public.configuracionpedido
         set actualizadopor = null
       where actualizadopor = ${usuario.id}
    `;

    await tx`delete from public.direccionusuario where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.dispositivo_push where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.suscripcion where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.usuariorol where usuarioidusuario = ${usuario.id}`;
    await tx`delete from public.usuario where idusuario = ${usuario.id}`;

    // Última operación: si Auth falla, la transacción deshace todo lo anterior.
    await borrarUsuarioAuth(usuario.id);
  });

  // La base ya confirma: los archivos que nadie usa se pueden borrar.
  for (const url of new Set(imagenes)) {
    await borrarImagenSiNoSeUsa(url);
  }
}

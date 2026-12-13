import { sql } from "@/server/database/client";
import { conActor } from "@/server/db";
import { ApiError } from "@/server/http";
import {
  actualizarEstadoReparto,
  cogerReparto,
  findMensajeroPorUsuario,
  findPedidoPorId,
  findRepartoAsignado,
  listarPool,
  listarRepartosDeMensajero,
  marcarCobrado,
  registrarIncidencia,
} from "@/server/repositories/orders";
import { idsAdministradoresActivos, notificar } from "@/server/repositories/accounts";
import {
  avisarCambioEstado,
  avisarPedidoAlNegocio,
} from "@/server/services/order-mails";
import type {
  EstadoPedido,
  PedidoEnPool,
  RepartoAsignado,
} from "@/shared/types/orders";
import type { UsuarioSesion } from "@/shared/types/roles";

/** Transiciones permitidas en el reparto. */
const SIGUIENTE: Record<string, EstadoPedido[]> = {
  asignado: ["preparando", "recogido"],
  preparando: ["recogido"],
  recogido: ["en_camino"],
  en_camino: ["entregado"],
};

/** Devuelve el perfil de reparto del usuario, activo y con municipio. */
async function mensajeroOperativo(usuario: UsuarioSesion, exigirActivo = true) {
  const mensajero = await findMensajeroPorUsuario(usuario.id);

  if (!mensajero) {
    throw new ApiError(403, "rol_requerido", "No tienes perfil de mensajero.");
  }

  if (exigirActivo && (!mensajero.activo || usuario.roles.mensajero !== "activo")) {
    throw new ApiError(
      403,
      "rol_no_activo",
      "Tu rol de mensajero no está activo: no puedes acceder al reparto.",
    );
  }

  if (!mensajero.municipioidmunicipio) {
    throw new ApiError(403, "sin_municipio", "Todavía no tienes un municipio asignado.");
  }

  return mensajero;
}

export async function listarPoolMensajero(
  usuario: UsuarioSesion,
): Promise<PedidoEnPool[]> {
  const mensajero = await mensajeroOperativo(usuario);

  return listarPool(mensajero.municipioidmunicipio!);
}

export async function listarMisRepartos(
  usuario: UsuarioSesion,
): Promise<RepartoAsignado[]> {
  // Un mensajero suspendido sigue viendo lo que tiene en curso para cerrarlo.
  const mensajero = await mensajeroOperativo(usuario, false);
  return listarRepartosDeMensajero(mensajero.idmensajero);
}

export async function cogerPedido(
  usuario: UsuarioSesion,
  pedidoId: string,
): Promise<void> {
  const mensajero = await mensajeroOperativo(usuario);

  const asignado = await conActor(usuario.id, "mensajero", (tx) =>
    cogerReparto(
      tx,
      pedidoId,
      mensajero.idmensajero,
      mensajero.municipioidmunicipio!,
    ),
  );

  if (!asignado) {
    throw new ApiError(
      409,
      "pedido_no_disponible",
      "Ese pedido ya lo cogió otro mensajero o dejó de estar disponible.",
    );
  }

  // Avisos del cambio a «asignado»: comprador e invitado, y el negocio.
  const pedido = await findPedidoPorId(pedidoId);

  if (pedido) {
    await avisarCambioEstado(pedido);
    await avisarPedidoAlNegocio(pedido, "asignado");
  }
}

export async function avanzarPedido(
  usuario: UsuarioSesion,
  pedidoId: string,
  nuevoEstado: EstadoPedido,
  cobrado?: boolean,
): Promise<{ incidencia: boolean }> {
  const mensajero = await mensajeroOperativo(usuario, false);
  const reparto = await findRepartoAsignado(pedidoId, mensajero.idmensajero);

  if (!reparto) {
    throw new ApiError(404, "pedido_no_asignado", "Ese pedido no está asignado a ti.");
  }

  const permitidos = SIGUIENTE[reparto.estado] ?? [];

  if (!permitidos.includes(nuevoEstado)) {
    throw new ApiError(
      409,
      "transicion_invalida",
      `No se puede pasar de «${reparto.estado}» a «${nuevoEstado}».`,
    );
  }

  const suspendido = usuario.roles.mensajero !== "activo";

  if (suspendido && !["recogido", "en_camino"].includes(reparto.estado)) {
    throw new ApiError(
      403,
      "mensajero_suspendido",
      "Como mensajero suspendido solo puedes cerrar los pedidos que ya tenías en curso.",
    );
  }

  if (nuevoEstado === "entregado" && cobrado !== true) {
    await conActor(usuario.id, "mensajero", (tx) =>
      registrarIncidencia(
        tx,
        pedidoId,
        "El mensajero marcó entregado sin cobro confirmado",
        usuario.id,
      ),
    );

    const admins = await idsAdministradoresActivos();
    await notificar(sql, admins, {
      titulo: "Pedido sin cobro",
      mensaje:
        "Un pedido se marcó como entregado sin confirmar el cobro. Revisa la incidencia en Pedidos.",
      tipo: "pedido",
      url: "/panel/administrador?seccion=pedidos",
    });

    return { incidencia: true };
  }

  await conActor(usuario.id, "mensajero", async (tx) => {
    if (nuevoEstado === "entregado") {
      await marcarCobrado(tx, pedidoId);
    }

    await actualizarEstadoReparto(tx, pedidoId, mensajero.idmensajero, nuevoEstado);
  });

  const pedido = await findPedidoPorId(pedidoId);
  if (pedido) await avisarCambioEstado(pedido);

  return { incidencia: false };
}

import { consultaConReintento, sql } from "@/server/database/client";
import { conActor } from "@/server/db";
import { ApiError } from "@/server/http";
import {
  actualizarVerificacion,
  aprobarRolMensajero,
  actualizarTarifaReparto,
  cambiarEstadoCuenta,
  contarAdministradoresActivos,
  listarUsuariosAdmin,
  otorgarRolActivo,
  quitarRol,
  resumenAdmin,
  avanzarEstadoReparto,
  avanzarEstadoSinReparto,
  cambiarReparto,
  cancelarPedidoAdmin,
  findRepartoPorPedido,
  liberarPedidoAdmin,
  listarColaReparto,
  listarMensajeros,
  listarMunicipiosReparto,
  listarNegociosParaVerificacion,
  listarPedidosActivos,
  pedidosBloqueantes,
  rechazarRolMensajero,
  suspenderRolMensajero,
} from "@/server/repositories/admin";
import {
  guardarConfiguracionPedido,
  leerConfiguracionPedido,
} from "@/server/repositories/order-config";
import { actualizarEstadosPorFecha } from "@/server/repositories/subscriptions";
import {
  listarSolicitudesMensajero,
  notificar,
} from "@/server/repositories/accounts";
import {
  findDatosPedidoParaAviso,
  findPedidoPorId,
  marcarCobrado,
} from "@/server/repositories/orders";
import {
  avisarCambioEstado,
  avisarPedidoLiberado,
} from "@/server/services/order-mails";
import { siguientesEstadosAdmin } from "@/shared/lib/orders";
import type { EstadoPedido } from "@/shared/types/orders";
import type { RolClave, UsuarioSesion } from "@/shared/types/roles";

const MOTIVO = (valor: string | null | undefined) => (valor ?? "").trim().slice(0, 255);

export async function listarSolicitudes() {
  return listarSolicitudesMensajero();
}

export async function resolverSolicitudMensajero(
  actor: UsuarioSesion,
  datos: {
    usuarioId: string;
    accion: "aprobar" | "rechazar";
    municipioId?: string;
    motivo?: string;
  },
): Promise<void> {
  if (!datos.usuarioId) {
    throw new ApiError(400, "datos_invalidos", "Falta la solicitud.");
  }

  if (datos.accion === "aprobar") {
    if (!datos.municipioId) {
      throw new ApiError(
        400,
        "municipio_requerido",
        "Asigna un municipio al mensajero antes de aprobarlo.",
      );
    }

    const [municipio] = await sql<{ idmunicipio: string }[]>`
      select idmunicipio from municipio where idmunicipio = ${datos.municipioId}
    `;

    if (!municipio) {
      throw new ApiError(400, "datos_invalidos", "El municipio no existe.");
    }

    const aprobado = await conActor(actor.id, "administrador", (tx) =>
      aprobarRolMensajero(tx, datos.usuarioId, actor.id, datos.municipioId!),
    );

    if (!aprobado) {
      throw new ApiError(
        409,
        "solicitud_ya_resuelta",
        "Otra persona ya resolvió esta solicitud.",
      );
    }

    await notificar(sql, [datos.usuarioId], {
      titulo: "Ya eres mensajero",
      mensaje: "Un administrador aprobó tu solicitud. Ya puedes entrar al panel de reparto.",
      tipo: "rol",
      url: "/mensajero",
    });

    return;
  }

  const motivo = MOTIVO(datos.motivo);

  if (motivo.length < 5) {
    throw new ApiError(
      400,
      "motivo_requerido",
      "Explica el motivo del rechazo (mínimo 5 caracteres).",
    );
  }

  const rechazado = await conActor(actor.id, "administrador", (tx) =>
    rechazarRolMensajero(tx, datos.usuarioId, actor.id, motivo),
  );

  if (!rechazado) {
    throw new ApiError(
      409,
      "solicitud_ya_resuelta",
      "Otra persona ya resolvió esta solicitud.",
    );
  }

  await notificar(sql, [datos.usuarioId], {
    titulo: "Solicitud de mensajero rechazada",
    mensaje: `Motivo: ${motivo}. Puedes volver a solicitarlo más adelante.`,
    tipo: "rol",
    url: "/mi-cuenta",
  });
}

export async function suspenderMensajero(
  actor: UsuarioSesion,
  datos: { usuarioId: string; motivo?: string },
): Promise<{ liberados: number; enCurso: number }> {
  const motivo = MOTIVO(datos.motivo) || "Suspendido por un administrador";

  const resultado = await conActor(actor.id, "administrador", (tx) =>
    suspenderRolMensajero(tx, datos.usuarioId, actor.id, motivo),
  );

  if (!resultado.aplicado) {
    throw new ApiError(
      404,
      "mensajero_no_activo",
      "Ese usuario no tiene un rol de mensajero activo o pendiente.",
    );
  }

  await notificar(sql, [datos.usuarioId], {
    titulo: "Tu rol de mensajero fue suspendido",
    mensaje:
      "Ya no puedes coger pedidos nuevos. Los que tenías en reparto siguen disponibles para cerrarlos.",
    tipo: "rol",
    url: "/mensajero",
  });

  // Aviso informativo a los negocios afectados por la liberación.
  for (const pedidoId of resultado.liberados) {
    const aviso = await findDatosPedidoParaAviso(pedidoId);

    await notificar(sql, aviso?.negocios ?? [], {
      titulo: "Pedido devuelto a la cola",
      mensaje:
        "Un mensajero fue suspendido y su pedido volvió al listado de repartos disponibles.",
      tipo: "pedido",
      url: "/empresario",
    });
  }

  return {
    liberados: resultado.liberados.length,
    enCurso: resultado.enCurso.length,
  };
}

export async function verificarNegocio(
  actor: UsuarioSesion,
  negocioId: string,
  accion: "verificar" | "rechazar",
  motivo?: string,
): Promise<void> {
  const texto = MOTIVO(motivo);

  if (accion === "rechazar" && texto.length < 5) {
    throw new ApiError(
      400,
      "motivo_requerido",
      "Explica el motivo del rechazo (mínimo 5 caracteres).",
    );
  }

  const resultado = await actualizarVerificacion(
    negocioId,
    accion,
    actor.id,
    accion === "rechazar" ? texto : null,
  );

  if (!resultado) {
    throw new ApiError(404, "negocio_no_encontrado", "Ese negocio no existe.");
  }

  if (!resultado.dueno) return;

  await notificar(sql, [resultado.dueno], {
    titulo:
      accion === "verificar"
        ? `${resultado.nombre} ya está verificado`
        : `${resultado.nombre} no pasó la verificación`,
    mensaje:
      accion === "verificar"
        ? "Tu negocio muestra ahora la insignia de verificado."
        : `Motivo: ${texto}. Corrige lo indicado y vuelve a enviarlo.`,
    tipo: "verificacion",
    url: `/panel/negocio/${negocioId}`,
  });
}

export async function alternarReparto(
  actor: UsuarioSesion,
  municipioId: string,
  activa: boolean,
): Promise<void> {
  if (!activa) {
    const bloqueantes = await pedidosBloqueantes(municipioId);

    if (bloqueantes.length > 0) {
      throw new ApiError(
        409,
        "reparto_con_pedidos",
        "No puedes apagar el reparto: hay pedidos pendientes sin mensajero en ese municipio.",
        { pedidos: bloqueantes },
      );
    }
  }

  await conActor(actor.id, "administrador", (tx) =>
    cambiarReparto(tx, municipioId, activa, actor.id),
  );
}

export async function actualizarTarifa(
  actor: UsuarioSesion,
  municipioId: string,
  tarifa: number,
): Promise<void> {
  if (!Number.isFinite(tarifa) || tarifa < 0 || tarifa > 1_000_000) {
    throw new ApiError(
      400,
      "tarifa_invalida",
      "La tarifa de reparto tiene que ser un importe positivo.",
    );
  }

  const redondeada = Math.round(tarifa * 100) / 100;

  const aplicada = await conActor(actor.id, "administrador", (tx) =>
    actualizarTarifaReparto(tx, municipioId, redondeada),
  );

  if (!aplicada) {
    throw new ApiError(404, "municipio_no_encontrado", "Ese municipio no existe.");
  }
}

export async function ajustarConfiguracionPedido(
  actor: UsuarioSesion,
  datos: { impuesto: number; recargoMultinegocio: number },
): Promise<void> {
  const impuesto = Number(datos.impuesto);
  const recargo = Number(datos.recargoMultinegocio);

  if (!Number.isFinite(impuesto) || impuesto < 0 || impuesto > 100) {
    throw new ApiError(
      400,
      "impuesto_invalido",
      "El impuesto QueTalla debe quedar entre 0 y 100 %.",
    );
  }

  if (!Number.isFinite(recargo) || recargo < 0 || recargo > 1_000_000) {
    throw new ApiError(
      400,
      "recargo_invalido",
      "El recargo por negocio extra tiene que ser un importe positivo.",
    );
  }

  await conActor(actor.id, "administrador", (tx) =>
    guardarConfiguracionPedido(
      tx,
      {
        impuesto: Math.round(impuesto * 100) / 100,
        recargoMultinegocio: Math.round(recargo * 100) / 100,
      },
      actor.id,
    ),
  );
}

export async function cancelarPedido(
  actor: UsuarioSesion,
  pedidoId: string,
  motivo: string,
): Promise<void> {
  const texto = MOTIVO(motivo);

  if (texto.length < 5) {
    throw new ApiError(
      400,
      "motivo_requerido",
      "La cancelación necesita un motivo de al menos 5 caracteres.",
    );
  }

  const [pedido] = await sql<{ estado: string }[]>`
    select estado from pedido where idpedido = ${pedidoId} limit 1
  `;

  if (!pedido) {
    throw new ApiError(404, "pedido_no_encontrado", "Ese pedido no existe.");
  }

  if (pedido.estado === "entregado") {
    throw new ApiError(409, "pedido_entregado", "Un pedido entregado no se puede cancelar.");
  }

  const aviso = await findDatosPedidoParaAviso(pedidoId);

  await conActor(
    actor.id,
    "administrador",
    (tx) => cancelarPedidoAdmin(tx, pedidoId, actor.id, texto),
    texto,
  );

  const detalle = await findPedidoPorId(pedidoId);
  if (detalle) await avisarCambioEstado(detalle, texto);

  await notificar(sql, aviso?.mensajeroUsuarioId ? [aviso.mensajeroUsuarioId] : [], {
    titulo: "Pedido cancelado por administración",
    mensaje: `El pedido que tenías asignado fue cancelado. Motivo: ${texto}.`,
    tipo: "pedido",
    url: "/mensajero",
  });

  await notificar(sql, aviso?.usuarioId ? [aviso.usuarioId] : [], {
    titulo: "Tu pedido fue cancelado",
    mensaje: `Motivo: ${texto}.`,
    tipo: "pedido",
    url: aviso?.token ? `/pedido/${aviso.token}` : "/pedidos",
  });
}

export async function liberarPedido(
  actor: UsuarioSesion,
  pedidoId: string,
): Promise<void> {
  const aviso = await findDatosPedidoParaAviso(pedidoId);

  const resultado = await conActor(actor.id, "administrador", (tx) =>
    liberarPedidoAdmin(tx, pedidoId, actor.id),
  );

  if (!resultado) {
    throw new ApiError(
      409,
      "pedido_no_liberable",
      "Solo se pueden liberar pedidos asignados o en preparación.",
    );
  }

  const detalle = await findPedidoPorId(pedidoId);
  if (detalle) await avisarPedidoLiberado(detalle);

  await notificar(
    sql,
    resultado.mensajeroUsuario ? [resultado.mensajeroUsuario] : [],
    {
      titulo: "Pedido retirado de tu lista",
      mensaje: "Un administrador liberó un pedido que tenías asignado.",
      tipo: "pedido",
      url: "/mensajero",
    },
  );

  await notificar(sql, aviso?.usuarioId ? [aviso.usuarioId] : [], {
    titulo: "Buscando repartidor",
    mensaje: "Tu pedido volvió al listado de reparto disponible.",
    tipo: "pedido",
    url: aviso?.token ? `/pedido/${aviso.token}` : "/pedidos",
  });
}

/** Administración avanza un pedido abierto. Los de recogida no tienen reparto. */
export async function avanzarEstadoPedido(
  actor: UsuarioSesion,
  pedidoId: string,
  estado: EstadoPedido,
  cobrado = true,
): Promise<{ estado: EstadoPedido }> {
  const detalle = await findPedidoPorId(pedidoId);

  if (!detalle) {
    throw new ApiError(404, "pedido_no_encontrado", "Ese pedido no existe.");
  }

  const reparto = await findRepartoPorPedido(pedidoId);
  const permitidos = siguientesEstadosAdmin(
    detalle.estado,
    detalle.tipoEntrega,
    Boolean(reparto?.mensajeroidmensajero),
  );

  if (!permitidos.includes(estado)) {
    throw new ApiError(
      409,
      "transicion_invalida",
      permitidos.length === 0
        ? "Ese pedido no admite más cambios de estado desde administración."
        : `Desde «${detalle.estado}» solo puedes pasar a: ${permitidos.join(", ")}.`,
      { siguientes: permitidos },
    );
  }

  await conActor(actor.id, "administrador", async (tx) => {
    if (estado === "entregado" && cobrado) {
      await marcarCobrado(tx, pedidoId);
    }

    if (reparto) {
      await avanzarEstadoReparto(tx, reparto.idmensajeria, estado);
    } else {
      await avanzarEstadoSinReparto(tx, pedidoId, estado, actor.id);
    }
  });

  const actualizado = await findPedidoPorId(pedidoId);
  if (actualizado) await avisarCambioEstado(actualizado);

  return { estado: actualizado?.estado ?? estado };
}

const ROLES_OTORGABLES: RolClave[] = ["administrador", "empresario"];

/**
 * Cambios sobre una cuenta desde el panel: suspenderla, reactivarla u otorgar
 * o quitarle un rol. Nadie puede tocar su propia cuenta para no quedarse sin
 * acceso, y siempre debe quedar al menos un administrador activo.
 */
export async function cambiarCuentaUsuario(
  actor: UsuarioSesion,
  datos: {
    usuarioId: string;
    accion: "suspender" | "reactivar" | "otorgar_rol" | "quitar_rol";
    rol?: string;
  },
): Promise<void> {
  if (!datos.usuarioId) {
    throw new ApiError(400, "datos_invalidos", "Falta la cuenta.");
  }

  if (datos.usuarioId === actor.id) {
    throw new ApiError(
      400,
      "accion_propia",
      "No puedes cambiar tu propia cuenta desde el panel.",
    );
  }

  const [cuenta] = await sql<
    { idusuario: string; nombre: string; activo: boolean }[]
  >`
    select idusuario, nombre, activo from usuario
     where idusuario = ${datos.usuarioId}
     limit 1
  `;

  if (!cuenta) {
    throw new ApiError(404, "usuario_no_encontrado", "Esa cuenta no existe.");
  }

  if (datos.accion === "suspender" || datos.accion === "reactivar") {
    const activo = datos.accion === "reactivar";

    const cambiado = await conActor(actor.id, "administrador", (tx) =>
      cambiarEstadoCuenta(tx, datos.usuarioId, activo),
    );

    if (!cambiado) {
      throw new ApiError(404, "usuario_no_encontrado", "Esa cuenta no existe.");
    }

    await notificar(sql, [datos.usuarioId], {
      titulo: activo ? "Tu cuenta volvió a estar activa" : "Tu cuenta fue suspendida",
      mensaje: activo
        ? "Ya puedes volver a entrar y usar QuéTalla con normalidad."
        : "Un administrador suspendió la cuenta. Escríbenos si crees que es un error.",
      tipo: "rol",
      url: activo ? "/mi-cuenta" : "/cuenta-suspendida",
    });

    return;
  }

  const clave = datos.rol as RolClave | undefined;

  if (!clave || !ROLES_OTORGABLES.includes(clave)) {
    throw new ApiError(
      400,
      "rol_invalido",
      "Ese rol no se puede otorgar desde el panel. Los roles de mensajero se aprueban desde Solicitudes.",
    );
  }

  if (datos.accion === "quitar_rol" && clave === "administrador") {
    const activos = await contarAdministradoresActivos();

    if (activos <= 1) {
      throw new ApiError(
        409,
        "ultimo_administrador",
        "Debe quedar al menos un administrador activo.",
      );
    }
  }

  const aplicado = await conActor(actor.id, "administrador", (tx) =>
    datos.accion === "otorgar_rol"
      ? otorgarRolActivo(tx, datos.usuarioId, clave, actor.id)
      : quitarRol(tx, datos.usuarioId, clave),
  );

  if (!aplicado) {
    throw new ApiError(
      409,
      "rol_sin_cambios",
      datos.accion === "quitar_rol"
        ? "Esa cuenta no tenía ese rol."
        : "No se pudo otorgar el rol.",
    );
  }

  await notificar(sql, [datos.usuarioId], {
    titulo:
      datos.accion === "otorgar_rol"
        ? `Ya tienes el rol de ${clave}`
        : `Se retiró tu rol de ${clave}`,
    mensaje:
      datos.accion === "otorgar_rol"
        ? "Un administrador activó este rol en tu cuenta. Entra en Mi cuenta para verlo."
        : "Un administrador retiró este rol de tu cuenta.",
    tipo: "rol",
    url: "/mi-cuenta",
  });
}

export async function cargarPanelAdmin() {
  // Pone al día los planes vencidos antes de mostrarlos en el panel.
  await actualizarEstadosPorFecha();

  // En serie: cada consulta reutiliza la conexión abierta y el pooler no
  // recibe una ráfaga de conexiones nuevas al abrir el panel.
  const solicitudes = await consultaConReintento(listarSolicitudesMensajero);
  const negocios = await consultaConReintento(listarNegociosParaVerificacion);
  const municipios = await consultaConReintento(listarMunicipiosReparto);
  const mensajeros = await consultaConReintento(listarMensajeros);
  const cola = await consultaConReintento(listarColaReparto);
  const pedidos = await consultaConReintento(listarPedidosActivos);
  const usuarios = await consultaConReintento(listarUsuariosAdmin);
  const resumen = await consultaConReintento(resumenAdmin);
  const configuracion = await consultaConReintento(leerConfiguracionPedido);

  return {
    solicitudes,
    negocios,
    municipios,
    mensajeros,
    cola,
    pedidos,
    usuarios,
    resumen,
    configuracion,
  };
}

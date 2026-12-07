import { consultaConReintento } from "@/server/database/client";
import { ApiError } from "@/server/http";
import {
  cancelarPedidoPendientePorToken,
  findPedidoPorToken,
  findPedidosDeUsuario,
  findProductosParaPedido,
  findPropietarioPedido,
  insertarPedido,
} from "@/server/repositories/orders";
import {
  avisarCambioEstado,
  avisarPedidoAlNegocio,
  avisarPedidoCreado,
} from "@/server/services/order-mails";
import { leerConfiguracionPedido } from "@/server/repositories/order-config";
import { precioConDescuento } from "@/shared/lib/money";
import {
  LIMITES,
  falloCorreo,
  falloDireccion,
  falloNombre,
  falloReferencia,
  falloTelefono,
} from "@/shared/lib/validation";
import type { PedidoDetalle, TipoEntrega } from "@/shared/types/orders";
import type { UsuarioSesion } from "@/shared/types/roles";

export type CrearPedidoInput = {
  usuario: UsuarioSesion | null;
  items: { productoId: string; cantidad: number }[];
  tipoEntrega: TipoEntrega;
  contacto: { nombre: string; correo: string; telefono: string };
  direccion?: string | null;
  referencia?: string | null;
  observaciones?: string | null;
  fechaSolicitada?: string | null;
};

const redondear = (valor: number) => Math.round(valor * 100) / 100;

/**
 * Crea un pedido de un solo municipio. El invitado no tiene cuenta: sus datos
 * quedan como snapshot en el pedido.
 */
export async function crearPedido(
  datos: CrearPedidoInput,
): Promise<{ id: string; token: string }> {
  if (!Array.isArray(datos.items) || datos.items.length === 0) {
    throw new ApiError(400, "carrito_vacio", "El pedido no tiene productos.");
  }

  if (datos.items.length > 50) {
    throw new ApiError(400, "carrito_grande", "El pedido tiene demasiados productos.");
  }

  const items = datos.items
    .map((item) => ({
      productoId: String(item.productoId ?? ""),
      cantidad: Math.trunc(Number(item.cantidad)),
    }))
    .filter((item) => item.productoId && item.cantidad > 0 && item.cantidad <= 99);

  if (items.length !== datos.items.length) {
    throw new ApiError(400, "datos_invalidos", "Hay productos con cantidades no válidas.");
  }

  const [productos, configuracion] = await Promise.all([
    findProductosParaPedido([...new Set(items.map((item) => item.productoId))]),
    leerConfiguracionPedido(),
  ]);

  const porId = new Map(productos.map((producto) => [producto.idproducto, producto]));

  for (const item of items) {
    const producto = porId.get(item.productoId);

    if (!producto || producto.negocio_eliminado) {
      throw new ApiError(404, "producto_no_disponible", "Uno de los productos ya no existe.");
    }

    if (producto.estado === "agotado") {
      throw new ApiError(
        409,
        "producto_no_disponible",
        `«${producto.nombreproducto}» está agotado ahora mismo.`,
      );
    }

    if (producto.estado === "vitrina") {
      throw new ApiError(
        409,
        "producto_no_disponible",
        `«${producto.nombreproducto}» es solo vitrina: el negocio lo muestra en su catálogo, pero no se puede pedir.`,
      );
    }
  }

  const municipios = new Set(productos.map((producto) => producto.municipioidmunicipio));

  if (municipios.size !== 1) {
    throw new ApiError(
      409,
      "municipios_distintos",
      "Todos los productos del pedido deben ser del mismo municipio. Separa la compra en varios pedidos.",
    );
  }

  const monedas = new Set(productos.map((producto) => producto.monedaidmoneda));

  if (monedas.size !== 1) {
    throw new ApiError(
      409,
      "monedas_distintas",
      "Los productos del pedido usan monedas distintas.",
    );
  }

  const municipio = productos[0];
  const tipoEntrega: TipoEntrega =
    datos.tipoEntrega === "recogida" ? "recogida" : "domicilio";

  if (tipoEntrega === "domicilio" && !municipio.mensajeriaactiva) {
    throw new ApiError(
      409,
      "reparto_no_disponible",
      "El reparto a domicilio no está activo en este municipio. Puedes recoger en tienda.",
    );
  }

  // Solo lo que está disponible en este momento sale por mensajería.
  const porEncargo = productos.find((producto) => producto.estado === "encargo");

  if (tipoEntrega === "domicilio" && porEncargo) {
    throw new ApiError(
      409,
      "domicilio_solo_disponibles",
      `«${porEncargo.nombreproducto}» es por encargo y se recoge en el negocio: no tiene mensajería a domicilio.`,
    );
  }

  const direccion = datos.direccion?.trim() ?? "";
  const referencia = datos.referencia?.trim() ?? "";
  const observaciones = datos.observaciones?.trim().slice(0, LIMITES.observaciones) || null;

  const nombre = datos.contacto?.nombre?.trim() ?? "";
  const correo = datos.contacto?.correo?.trim().toLowerCase() ?? "";
  const telefono = datos.contacto?.telefono?.trim() ?? "";

  const errores = [
    falloNombre(nombre, "El nombre de quien recibe"),
    falloCorreo(correo, "El correo de contacto", LIMITES.correo),
    falloTelefono(telefono, "El teléfono de contacto", LIMITES.telefonoUsuario),
    tipoEntrega === "domicilio"
      ? falloDireccion(direccion, "La dirección de entrega")
      : null,
    falloReferencia(referencia),
  ];

  const error = errores.find(Boolean);

  if (error) {
    throw new ApiError(400, "datos_invalidos", error);
  }

  let fechaSolicitada = new Date(Date.now() + 60 * 60 * 1000);

  if (datos.fechaSolicitada) {
    const fecha = new Date(datos.fechaSolicitada);

    if (Number.isNaN(fecha.getTime())) {
      throw new ApiError(400, "datos_invalidos", "La fecha de entrega no es válida.");
    }

    fechaSolicitada = fecha;
  }

  const lineas = items.map((item) => {
    const producto = porId.get(item.productoId)!;
    const precio = precioConDescuento(producto.precio, producto.descuento);

    return {
      productoId: producto.idproducto,
      negocioId: producto.negocioidnegocio,
      nombre: producto.nombreproducto,
      precio,
      cantidad: item.cantidad,
      subtotal: redondear(precio * item.cantidad),
    };
  });

  const subtotal = redondear(
    lineas.reduce((total, linea) => total + linea.subtotal, 0),
  );

  const negocios = new Set(lineas.map((linea) => linea.negocioId));

  // La tarifa municipal es la base y cada negocio extra suma el recargo.
  const importeMensajeria =
    tipoEntrega === "domicilio"
      ? redondear(
          Math.max(0, municipio.tarifareparto) +
            configuracion.recargoMultinegocio * Math.max(0, negocios.size - 1),
        )
      : 0;
  const impuesto = redondear((subtotal * configuracion.impuesto) / 100);

  const creado = await insertarPedido({
    usuarioId: datos.usuario?.id ?? null,
    contacto: { nombre, correo, telefono },
    tipoEntrega,
    direccion: tipoEntrega === "domicilio" ? direccion : null,
    referencia: referencia || null,
    observaciones,
    fechaSolicitada,
    municipioId: municipio.municipioidmunicipio,
    monedaId: municipio.monedaidmoneda,
    subtotal,
    importeMensajeria,
    impuesto,
    total: redondear(subtotal + importeMensajeria + impuesto),
    items: lineas,
  });

  // El aviso por correo es best-effort: nunca invalida un pedido ya guardado.
  const pedido = await obtenerPedido(creado.token);
  await avisarPedidoCreado(pedido);

  // En recogida no hay asignación: el negocio debe saberlo al instante.
  if (pedido.tipoEntrega === "recogida") {
    await avisarPedidoAlNegocio(pedido, "recogida");
  }

  return creado;
}

export async function obtenerPedido(token: string): Promise<PedidoDetalle> {
  const pedido = await consultaConReintento(() => findPedidoPorToken(token));

  if (!pedido) {
    throw new ApiError(404, "pedido_no_encontrado", "No encontramos ese pedido.");
  }

  return pedido;
}

export async function cancelarPedido(
  token: string,
  usuario: UsuarioSesion | null,
): Promise<PedidoDetalle> {
  const propietario = await findPropietarioPedido(token);

  if (!propietario) {
    throw new ApiError(404, "pedido_no_encontrado", "No encontramos ese pedido.");
  }

  if (
    propietario.usuarioId &&
    propietario.usuarioId !== usuario?.id
  ) {
    throw new ApiError(403, "sin_permiso", "Ese pedido no es tuyo.");
  }

  if (propietario.estado !== "pendiente") {
    throw new ApiError(
      409,
      "pedido_no_cancelable",
      "El pedido ya no se puede cancelar: cambió de estado.",
    );
  }

  const cancelado = await cancelarPedidoPendientePorToken(
    token,
    "Cancelado por el comprador",
    usuario?.id ?? null,
  );

  if (!cancelado) {
    throw new ApiError(409, "pedido_no_cancelable", "El pedido acaba de cambiar de estado.");
  }

  const pedido = await obtenerPedido(token);
  await avisarCambioEstado(pedido, "Cancelado por el comprador");

  return pedido;
}

export async function listarMisPedidos(
  usuarioId: string,
): Promise<PedidoDetalle[]> {
  return consultaConReintento(() => findPedidosDeUsuario(usuarioId));
}

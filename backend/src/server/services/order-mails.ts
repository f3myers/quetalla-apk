import { baseUrl, enviarCorreo } from "@/server/email";
import { findNegociosDelPedido } from "@/server/repositories/orders";
import { formatearDinero } from "@/shared/lib/money";
import { ETIQUETA_ESTADO, formatearFecha } from "@/shared/lib/orders";
import type { EstadoPedido, PedidoDetalle } from "@/shared/types/orders";

const ASUNTO: Record<EstadoPedido, string> = {
  pendiente: "Recibimos tu pedido",
  asignado: "Un mensajero ya tiene tu pedido",
  preparando: "El negocio está preparando tu pedido",
  recogido: "El mensajero recogió tu pedido",
  en_camino: "Tu pedido va en camino",
  entregado: "Pedido entregado",
  cancelado: "Tu pedido fue cancelado",
};

const TITULO: Record<EstadoPedido, string> = {
  pendiente: "Pedido confirmado",
  asignado: "Pedido asignado",
  preparando: "En preparación",
  recogido: "Pedido recogido",
  en_camino: "Va en camino",
  entregado: "Pedido entregado",
  cancelado: "Pedido cancelado",
};

const DETALLE: Record<EstadoPedido, string> = {
  pendiente:
    "Guardamos tu pedido. En cuanto haya un mensajero disponible para tu municipio, te avisamos por correo. También puedes seguir su estado cuando quieras con el botón de abajo.",
  asignado:
    "Un mensajero tomó tu pedido y se dirige al negocio. Te escribiremos en cada cambio de estado.",
  preparando:
    "El negocio está terminando de preparar tu compra. El mensajero espera para recogerla.",
  recogido:
    "El mensajero ya tiene tu pedido en mano y sale hacia la dirección de entrega.",
  en_camino:
    "Tu pedido está de camino. Ten el importe preparado: se paga en efectivo al recibirlo.",
  entregado:
    "El pedido llegó a su destino. Gracias por comprar en QuéTalla; si algo no salió bien, responde a este correo y lo revisamos.",
  cancelado:
    "El pedido quedó cancelado. Si hiciste el pago en efectivo al recibirlo, no tienes que abonar nada.",
};

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function idCorto(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

function resumenItems(pedido: PedidoDetalle): string {
  const lineas = pedido.items
    .slice(0, 5)
    .map((item) => `${item.cantidad} × ${item.nombreProducto}`);

  if (pedido.items.length > 5) {
    lineas.push(`y ${pedido.items.length - 5} producto(s) más`);
  }

  return lineas.join("\n");
}

function enlaceSeguimiento(pedido: PedidoDetalle): string {
  return `${baseUrl()}/pedido/${pedido.token}`;
}

function cuerpoHtml(
  pedido: PedidoDetalle,
  titulo: string,
  detalle: string,
  nota?: string,
): string {
  const url = enlaceSeguimiento(pedido);
  const filas = [
    ["Pedido", `#${idCorto(pedido.id)}`],
    ["Estado", ETIQUETA_ESTADO[pedido.estado]],
    ["Entrega", pedido.tipoEntrega === "domicilio" ? "A domicilio" : "Recoger en tienda"],
    ["Municipio", pedido.municipio],
    ["Solicitado para", formatearFecha(pedido.fechaSolicitada)],
    ["Total a pagar", `${formatearDinero(pedido.total, pedido.moneda)} (efectivo al recibir)`],
  ]
    .map(
      ([etiqueta, valor]) => `
        <tr>
          <td style="padding:6px 0;color:#64748b;font-size:14px;">${escapar(etiqueta)}</td>
          <td style="padding:6px 0;color:#0f172a;font-size:14px;text-align:right;font-weight:600;">${escapar(valor)}</td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
            <tr>
              <td style="background:#7c3aed;padding:20px 28px;">
                <p style="margin:0;color:#ffffff;font-size:18px;font-weight:700;letter-spacing:-0.02em;">QuéTalla</p>
                <p style="margin:4px 0 0;color:#ede9fe;font-size:13px;">${escapar(titulo)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 10px;color:#0f172a;font-size:22px;line-height:1.3;">${escapar(titulo)}</h1>
                <p style="margin:0 0 18px;color:#475569;font-size:15px;line-height:1.6;">${escapar(detalle)}</p>

                ${
                  nota
                    ? `<p style="margin:0 0 18px;padding:12px 14px;background:#fef3c7;border-radius:10px;color:#92400e;font-size:14px;line-height:1.5;">${escapar(nota)}</p>`
                    : ""
                }

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;margin:0 0 18px;">
                  ${filas}
                </table>

                <p style="margin:0 0 6px;color:#64748b;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;">Tu compra</p>
                <p style="margin:0 0 22px;color:#334155;font-size:14px;line-height:1.7;white-space:pre-line;">${escapar(resumenItems(pedido))}</p>

                <a href="${url}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:13px 22px;border-radius:12px;">Ver el seguimiento</a>

                <p style="margin:20px 0 0;color:#94a3b8;font-size:12px;line-height:1.6;">
                  Si el botón no funciona, copia este enlace:<br />
                  <a href="${url}" style="color:#7c3aed;">${url}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;">
                <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.6;">
                  Recibes este correo porque hiciste un pedido en QuéTalla. Los datos
                  de contacto quedaron guardados con tu pedido.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function cuerpoTexto(pedido: PedidoDetalle, titulo: string, detalle: string): string {
  return [
    `QuéTalla · ${titulo}`,
    "",
    detalle,
    "",
    `Pedido: #${idCorto(pedido.id)}`,
    `Estado: ${ETIQUETA_ESTADO[pedido.estado]}`,
    `Entrega: ${pedido.tipoEntrega === "domicilio" ? "A domicilio" : "Recoger en tienda"}`,
    `Municipio: ${pedido.municipio}`,
    `Total: ${formatearDinero(pedido.total, pedido.moneda)} (efectivo al recibir)`,
    "",
    "Tu compra:",
    resumenItems(pedido),
    "",
    `Seguimiento: ${enlaceSeguimiento(pedido)}`,
  ].join("\n");
}

const AVISO_NEGOCIO = {
  recogida: {
    titulo: "Pedido para recoger en tienda",
    detalle:
      "Un cliente hizo un pedido para recoger en tu negocio. Prepara los productos y tenlos localizados para cuando llegue.",
  },
  asignado: {
    titulo: "Prepara este pedido",
    detalle:
      "Un mensajero tomó el pedido y pasará por tu negocio. Prepara los productos para entregárselos cuando llegue.",
  },
} as const;

export type AvisoNegocio = keyof typeof AVISO_NEGOCIO;

function subtotalDe(items: PedidoDetalle["items"]): number {
  return items.reduce((total, item) => total + item.subtotal, 0);
}

function cuerpoNegocioHtml(
  pedido: PedidoDetalle,
  negocio: string,
  items: PedidoDetalle["items"],
  titulo: string,
  detalle: string,
): string {
  const filas = items
    .map(
      (item) => `
        <tr>
          <td style="padding:6px 0;color:#0f172a;font-size:14px;">${escapar(String(item.cantidad))} × ${escapar(item.nombreProducto)}</td>
          <td style="padding:6px 0;color:#0f172a;font-size:14px;text-align:right;">${escapar(formatearDinero(item.subtotal, pedido.moneda))}</td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
            <tr>
              <td style="background:#7c3aed;padding:20px 28px;">
                <p style="margin:0;color:#ffffff;font-size:18px;font-weight:700;letter-spacing:-0.02em;">QuéTalla</p>
                <p style="margin:4px 0 0;color:#ede9fe;font-size:13px;">${escapar(negocio)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 10px;color:#0f172a;font-size:22px;line-height:1.3;">${escapar(titulo)}</h1>
                <p style="margin:0 0 18px;color:#475569;font-size:15px;line-height:1.6;">${escapar(detalle)}</p>

                <p style="margin:0 0 6px;color:#64748b;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;">Pedido #${idCorto(pedido.id)}</p>
                <p style="margin:0 0 4px;color:#334155;font-size:14px;">Cliente: ${escapar(pedido.contacto.nombre)} · ${escapar(pedido.contacto.telefono)}</p>
                <p style="margin:0 0 4px;color:#334155;font-size:14px;">Entrega: ${escapar(
                  pedido.tipoEntrega === "domicilio"
                    ? `A domicilio en ${pedido.municipio}`
                    : "Recogida en tienda",
                )}</p>
                <p style="margin:0 0 18px;color:#334155;font-size:14px;">Solicitado para: ${escapar(formatearFecha(pedido.fechaSolicitada))}</p>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;margin:0 0 14px;">
                  ${filas}
                  <tr>
                    <td style="padding:10px 0 4px;color:#0f172a;font-size:14px;font-weight:700;">Total de tus productos</td>
                    <td style="padding:10px 0 4px;color:#0f172a;font-size:14px;font-weight:700;text-align:right;">${escapar(formatearDinero(subtotalDe(items), pedido.moneda))}</td>
                  </tr>
                </table>

                <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.6;">
                  Recibes este correo porque tu negocio está registrado en QuéTalla.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function cuerpoNegocioTexto(
  pedido: PedidoDetalle,
  negocio: string,
  items: PedidoDetalle["items"],
  titulo: string,
  detalle: string,
): string {
  return [
    `QuéTalla · ${negocio} · ${titulo}`,
    "",
    detalle,
    "",
    `Pedido: #${idCorto(pedido.id)}`,
    `Cliente: ${pedido.contacto.nombre} · ${pedido.contacto.telefono}`,
    `Entrega: ${
      pedido.tipoEntrega === "domicilio"
        ? `A domicilio en ${pedido.municipio}`
        : "Recogida en tienda"
    }`,
    `Solicitado para: ${formatearFecha(pedido.fechaSolicitada)}`,
    "",
    "Productos:",
    ...items.map((item) => `${item.cantidad} × ${item.nombreProducto}`),
    "",
    `Total de tus productos: ${formatearDinero(subtotalDe(items), pedido.moneda)}`,
  ].join("\n");
}

/**
 * Avisa por correo a cada negocio implicado. Si la consulta falla, el pedido
 * ya está guardado: se registra y se sigue.
 */
export async function avisarPedidoAlNegocio(
  pedido: PedidoDetalle,
  aviso: AvisoNegocio,
): Promise<void> {
  try {
    const negocios = await findNegociosDelPedido(pedido.id);

    for (const negocio of negocios) {
      const items = pedido.items.filter(
        (item) => item.negocioSlug === negocio.slug,
      );

      if (items.length === 0) continue;

      const { titulo, detalle } = AVISO_NEGOCIO[aviso];

      await enviarCorreo({
        para: negocio.correo,
        asunto: `Pedido #${idCorto(pedido.id)} · ${titulo}`,
        texto: cuerpoNegocioTexto(pedido, negocio.nombre, items, titulo, detalle),
        html: cuerpoNegocioHtml(pedido, negocio.nombre, items, titulo, detalle),
      });
    }
  } catch (error) {
    console.error("[correo] no se pudo avisar al negocio:", error);
  }
}

export async function avisarPedidoCreado(pedido: PedidoDetalle): Promise<void> {
  await enviarCorreo({
    para: pedido.contacto.correo,
    asunto: `Pedido #${idCorto(pedido.id)} · ${ASUNTO.pendiente}`,
    texto: cuerpoTexto(pedido, TITULO.pendiente, DETALLE.pendiente),
    html: cuerpoHtml(pedido, TITULO.pendiente, DETALLE.pendiente),
  });
}

export async function avisarPedidoLiberado(pedido: PedidoDetalle): Promise<void> {
  const titulo = "Seguimos buscando mensajero";
  const detalle =
    "Tu pedido volvió al listado de repartos disponibles de tu municipio y sigue en cola. En cuanto un mensajero lo tome, te avisamos.";

  await enviarCorreo({
    para: pedido.contacto.correo,
    asunto: `Pedido #${idCorto(pedido.id)} · ${titulo}`,
    texto: cuerpoTexto(pedido, titulo, detalle),
    html: cuerpoHtml(pedido, titulo, detalle),
  });
}

export async function avisarCambioEstado(
  pedido: PedidoDetalle,
  motivo?: string | null,
): Promise<void> {
  const nota =
    pedido.estado === "cancelado" && motivo?.trim()
      ? `Motivo: ${motivo.trim()}`
      : undefined;

  await enviarCorreo({
    para: pedido.contacto.correo,
    asunto: `Pedido #${idCorto(pedido.id)} · ${ASUNTO[pedido.estado]}`,
    texto: cuerpoTexto(pedido, TITULO[pedido.estado], DETALLE[pedido.estado]),
    html: cuerpoHtml(pedido, TITULO[pedido.estado], DETALLE[pedido.estado], nota),
  });
}

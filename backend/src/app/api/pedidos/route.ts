import { getUsuarioSesion, requireApiUsuario } from "@/server/auth";
import { jsonOk, leerCuerpo, ruta } from "@/server/http";
import { crearPedido, listarMisPedidos } from "@/server/services/orders";
import type { TipoEntrega } from "@/shared/types/orders";

/** GET /api/pedidos · pedidos de la cuenta. */
export const GET = ruta(async () => {
  const usuario = await requireApiUsuario();
  return jsonOk(await listarMisPedidos(usuario.id));
});

/** POST /api/pedidos · cualquier persona, con cuenta o como invitado. */
export const POST = ruta(async (request) => {
  const usuario = await getUsuarioSesion();
  const cuerpo = await leerCuerpo(request);

  const items = Array.isArray(cuerpo.items)
    ? (cuerpo.items as unknown[]).map((item) => {
        const fila = (item ?? {}) as Record<string, unknown>;
        return {
          productoId: String(fila.productoId ?? ""),
          cantidad: Number(fila.cantidad ?? 0),
        };
      })
    : [];

  const tipoEntrega: TipoEntrega =
    cuerpo.tipoEntrega === "recogida" ? "recogida" : "domicilio";

  const contacto = (cuerpo.contacto ?? {}) as Record<string, unknown>;

  const creado = await crearPedido({
    usuario,
    items,
    tipoEntrega,
    contacto: {
      nombre: String(contacto.nombre ?? usuario?.nombre ?? ""),
      correo: String(contacto.correo ?? usuario?.correo ?? ""),
      telefono: String(contacto.telefono ?? usuario?.telefono ?? ""),
    },
    direccion: typeof cuerpo.direccion === "string" ? cuerpo.direccion : null,
    referencia: typeof cuerpo.referencia === "string" ? cuerpo.referencia : null,
    observaciones:
      typeof cuerpo.observaciones === "string" ? cuerpo.observaciones : null,
    fechaSolicitada:
      typeof cuerpo.fechaSolicitada === "string" ? cuerpo.fechaSolicitada : null,
  });

  return jsonOk(creado, 201);
});

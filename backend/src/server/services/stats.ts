import { findMensajeroPorUsuario } from "@/server/repositories/orders";
import {
  statsDeComprador,
  statsDeEmpresario,
  statsDeMensajero,
  type DatosComprador,
  type DatosEmpresario,
  type DatosMensajero,
} from "@/server/repositories/stats";
import type {
  Estadisticas,
  RolEstadisticas,
} from "@/shared/types/stats";
import type { UsuarioSesion } from "@/shared/types/roles";

const numero = (valor: number) => valor.toLocaleString("es-ES");

function plural(cantidad: number, singular: string, varios: string): string {
  return `${numero(cantidad)} ${cantidad === 1 ? singular : varios}`;
}

function consejosComprador(datos: DatosComprador): string[] {
  const consejos: string[] = [];

  if (datos.resumen.pedidos === 0) {
    consejos.push(
      "Todavía no has hecho ningún pedido. Explora los negocios de tu municipio y estrena el carrito.",
    );
  }

  if (datos.resumen.enCurso > 0) {
    consejos.push(
      `Tienes ${plural(datos.resumen.enCurso, "pedido", "pedidos")} en curso: puedes seguir su estado desde «Mis pedidos».`,
    );
  }

  if (datos.resumen.favoritos === 0) {
    consejos.push(
      "Guarda los negocios y productos que te gusten para encontrarlos en un toque.",
    );
  }

  if (datos.topNegocios[0]) {
    consejos.push(
      `Donde más compras es «${datos.topNegocios[0].nombre}». Revisa si tiene novedades.`,
    );
  }

  if (datos.gastoPorMoneda.length > 1) {
    consejos.push(
      "Has comprado en varias monedas: cada importe se muestra por separado para no falsear el gasto.",
    );
  }

  return consejos.slice(0, 3);
}

function consejosEmpresario(datos: DatosEmpresario): string[] {
  const consejos: string[] = [];
  const pedidosSemana = datos.porDia
    .slice(-7)
    .reduce((total, dia) => total + dia.pedidos, 0);

  if (datos.totales.pedidos === 0) {
    consejos.push(
      "Aún no hay ventas registradas. Comparte tu ficha y revisa que tus productos estén disponibles.",
    );
  } else if (pedidosSemana === 0) {
    consejos.push(
      "No hay pedidos en los últimos 7 días. Prueba una oferta con descuento o actualiza tu catálogo.",
    );
  }

  if (datos.inventario.agotados > 0) {
    consejos.push(
      `${plural(datos.inventario.agotados, "producto agotado", "productos agotados")}: reponerlos evita perder pedidos.`,
    );
  }

  if (datos.inventario.vitrina > 0) {
    consejos.push(
      `${plural(datos.inventario.vitrina, "producto está", "productos están")} en vitrina y no se pueden pedir; cámbialos a disponible si quieres venderlos.`,
    );
  }

  if (datos.topProductos[0]) {
    consejos.push(
      `«${datos.topProductos[0].nombre}» es tu producto más vendido (${plural(datos.topProductos[0].unidades, "unidad", "unidades")}): cuida tus existencias.`,
    );
  }

  if (datos.ingresosPorMoneda.length > 1) {
    consejos.push(
      "Tus ventas están en varias monedas; no se suman entre sí para no falsear los totales.",
    );
  }

  return consejos.slice(0, 3);
}

function consejosMensajero(datos: DatosMensajero): string[] {
  const consejos: string[] = [];

  if (datos.totales.entregas === 0 && datos.totales.enCurso === 0) {
    consejos.push(
      "Aún no tienes repartos. Cuando el reparto esté activo en tu municipio, los pedidos aparecerán en el pool.",
    );
  }

  if (datos.totales.enCurso > 0) {
    consejos.push(
      `Tienes ${plural(datos.totales.enCurso, "reparto abierto", "repartos abiertos")}: ciérralos al entregar para liberar tu agenda.`,
    );
  }

  if (datos.totales.cobrosPendientes > 0) {
    consejos.push(
      `${plural(datos.totales.cobrosPendientes, "entrega queda", "entregas quedan")} sin cobro confirmado. Confírmalo para evitar incidencias.`,
    );
  }

  if (datos.tiempoMedioMin !== null && datos.tiempoMedioMin > 60) {
    consejos.push(
      "Tu tiempo medio de entrega supera la hora. Agrupa pedidos del mismo municipio para optimizar la ruta.",
    );
  } else if (
    datos.tiempoMedioMin !== null &&
    datos.totales.entregas >= 5
  ) {
    consejos.push(
      `Buen ritmo: ${plural(datos.totales.entregas, "entrega completada", "entregas completadas")} con una media de ${datos.tiempoMedioMin} minutos.`,
    );
  }

  if (datos.totales.canceladas > 0) {
    consejos.push(
      `${plural(datos.totales.canceladas, "reparto cancelado", "repartos cancelados")} en tu historial. Revisa con administración si alguno no depende de ti.`,
    );
  }

  return consejos.slice(0, 3);
}

/**
 * Resuelve las pestañas disponibles y carga solo el rol activo: entrar a
 * «Mis compras» no ejecuta las consultas de empresario ni de mensajero.
 */
export async function cargarEstadisticas(
  usuario: UsuarioSesion,
  rolSolicitado?: string,
): Promise<Estadisticas> {
  const disponibles: RolEstadisticas[] = ["comprador"];

  if (usuario.roles.empresario === "activo") disponibles.push("empresario");
  if (usuario.roles.mensajero === "activo") disponibles.push("mensajero");

  const pedido = disponibles.find((rol) => rol === rolSolicitado);

  if (pedido === "empresario") {
    const datos = await statsDeEmpresario(usuario.id);

    return {
      roles: disponibles,
      activo: "empresario",
      comprador: null,
      empresario: { ...datos, consejos: consejosEmpresario(datos) },
      mensajero: null,
    };
  }

  if (pedido === "mensajero") {
    const mensajero = await findMensajeroPorUsuario(usuario.id);

    if (mensajero) {
      const datos = await statsDeMensajero(mensajero.idmensajero);

      return {
        roles: disponibles,
        activo: "mensajero",
        comprador: null,
        empresario: null,
        mensajero: { ...datos, consejos: consejosMensajero(datos) },
      };
    }
  }

  // Rol activo sin ficha de mensajero (o pestaña desconocida): comprador.
  const datos = await statsDeComprador(usuario.id);

  return {
    roles:
      pedido === "mensajero"
        ? disponibles.filter((rol) => rol !== "mensajero")
        : disponibles,
    activo: "comprador",
    comprador: { ...datos, consejos: consejosComprador(datos) },
    empresario: null,
    mensajero: null,
  };
}

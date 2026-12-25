import { Platform } from "react-native";
import { API_URL } from "@/config/env";
import {
  apiDatos,
  ApiError,
  apiDelete,
  apiPatch,
  apiPost,
  apiPut,
} from "@/services/api";
import type { ImagenElegida } from "@/features/profile/api";
import type { ImagenSubida } from "@/lib/imagenes";
import type { EstadoPedido } from "@/types/order";
import type { Suscripcion } from "@/types/plan";

export type NegocioPropio = {
  id: string;
  nombre: string;
  slug: string;
  tipo: "local" | "servicio" | "tienda" | "empresa";
  direccion: string;
  municipio: string;
  descripcionCorta: string;
  portada: string | null;
  estadoVerificacion: "pendiente" | "verificado" | "rechazado";
  verificado: boolean;
  motivoRechazo: string | null;
  suspendido: boolean;
  motivoSuspension: string | null;
  creadoEn: string;
};

export type NuevoNegocio = {
  nombre: string;
  tipo: NegocioPropio["tipo"];
  descripcionCorta: string;
  descripcion: string;
  direccion: string;
  telefono: string;
  whatsapp: string;
  correo: string;
  municipioId: string;
  sitioWeb?: string;
  instagram?: string;
  facebook?: string;
  portada?: string;
};

export type PedidoEnPool = {
  pedidoId: string;
  negocio: string;
  municipio: string;
  importeReparto: number;
  fechaSolicitada: string;
  total: number;
};

export type RepartoAsignado = PedidoEnPool & {
  estado: EstadoPedido;
  direccion: string | null;
  telefono: string;
  referencia: string | null;
  observaciones: string | null;
  cobrado: boolean;
};

export type SolicitudRol = {
  usuarioId: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  estado: "pendiente" | "activo" | "rechazado" | "suspendido";
  solicitadoEn: string | null;
  resueltoEn: string | null;
  otorgadoPor: string | null;
  motivoRechazo: string | null;
};

export type NegocioAdmin = {
  id: string;
  nombre: string;
  slug: string;
  estadoVerificacion: "pendiente" | "verificado" | "rechazado";
  creadoEn: string;
  municipio: string;
  dueno: string | null;
  /** `true` si está oculto por un administrador. */
  suspendido: boolean;
  motivoSuspension: string | null;
  motivoRechazo: string | null;
};

export type MunicipioAdmin = {
  id: string;
  nombre: string;
  provincia: string;
  activa: boolean;
  tarifa: number;
  mensajerosActivos: number;
  pedidosEnCola: number;
};

export type MensajeroAdmin = {
  usuarioId: string;
  nombre: string;
  correo: string;
  municipio: string | null;
  disponible: boolean;
  activo: boolean;
  resueltoEn: string | null;
  otorgadoPor: string | null;
};

export type ColaReparto = {
  municipio: string;
  pendientes: number;
  sinMensajero: number;
  enCurso: number;
};

export type PedidoAdmin = {
  id: string;
  estado: EstadoPedido;
  tipoEntrega: "domicilio" | "recogida";
  total: number;
  moneda: string;
  cobrado: boolean;
  asignado: boolean;
  fechaSolicitada: string;
  municipio: string;
  negocio: string | null;
  cliente: string | null;
  telefono: string | null;
  mensajero: string | null;
  siguientes: EstadoPedido[];
};

export type PlanUsuarioAdmin = {
  clave: string;
  nombre: string;
  /** `true` si el plan se paga. */
  pago: boolean;
  estado: string;
  venceEn: string | null;
  heredado: boolean;
};

export type UsuarioAdmin = {
  id: string;
  nombre: string;
  correo: string;
  perfilCompleto: boolean;
  activo: boolean;
  creadoEn: string;
  pedidos: number;
  roles: Partial<Record<"empresario" | "mensajero" | "administrador", string>>;
  /** Plan efectivo de la cuenta. Siempre existe: como mínimo, Gratis. */
  plan: PlanUsuarioAdmin;
};

export type ResumenAdmin = {
  usuarios: number;
  usuariosActivos: number;
  negocios: number;
  negociosPendientes: number;
  pedidosAbiertos: number;
  pedidosEntregados: number;
  ingresos: number;
  mensajerosActivos: number;
  solicitudesPendientes: number;
};

export type PlanAdmin = {
  clave: string;
  nombre: string;
  duracionMeses: number | null;
  precio: number;
  moneda: string;
  pago: boolean;
  limites: {
    negocios: number | null;
    productos: number | null;
    empleos: number | null;
    eventos: number | null;
  };
  rolRequerido: "empresario" | "mensajero" | null;
};

export type SuscripcionesAdmin = {
  planes: PlanAdmin[];
  suscripciones: Suscripcion[];
};

export type DatosAsignacionPlan = {
  usuarioId: string;
  planClave: string;
  /** Fecha ISO opcional; si falta se usa la duración del plan. */
  venceEn?: string;
  notas?: string;
};

export type ConfiguracionPedido = {
  impuesto: number;
  recargoMultinegocio: number;
};

export type PanelAdmin = {
  solicitudes: SolicitudRol[];
  negocios: NegocioAdmin[];
  municipios: MunicipioAdmin[];
  mensajeros: MensajeroAdmin[];
  cola: ColaReparto[];
  pedidos: PedidoAdmin[];
  usuarios: UsuarioAdmin[];
  resumen: ResumenAdmin;
  configuracion: ConfiguracionPedido;
};

export type RepartosMensajero = {
  pool: PedidoEnPool[];
  asignados: RepartoAsignado[];
};

export function listarMisNegocios(token: string, signal?: AbortSignal) {
  return apiDatos<NegocioPropio[]>("/api/empresario/negocios", undefined, {
    token,
    signal,
  });
}

export function crearNegocioPropio(token: string, datos: NuevoNegocio) {
  return apiPost<{ datos: { id: string; slug: string } }>(
    "/api/empresario/negocios",
    datos,
    { token },
  );
}

/** POST /api/empresario/negocios/imagen · multipart, devuelve la imagen. */
export async function subirPortadaNegocio(
  token: string,
  imagen: ImagenElegida,
): Promise<ImagenSubida> {
  const formulario = new FormData();

  if (Platform.OS === "web" && imagen.archivo) {
    formulario.append("archivo", imagen.archivo);
  } else {
    formulario.append("archivo", {
      uri: imagen.uri,
      name: imagen.nombre,
      type: imagen.tipo,
    } as unknown as Blob);
  }

  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), 40000);

  try {
    const respuesta = await fetch(`${API_URL}/api/empresario/negocios/imagen`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formulario,
      signal: control.signal,
    });

    const cuerpo = (await respuesta.json().catch(() => null)) as {
      datos?: { url?: string; miniatura?: string };
      error?: string;
    } | null;

    if (!respuesta.ok) {
      throw new ApiError(
        cuerpo?.error ?? "No se pudo subir la portada.",
        respuesta.status,
      );
    }

    const url = cuerpo?.datos?.url;

    if (!url) throw new ApiError("El servidor no devolvió la imagen.", 500);

    return {
      url,
      miniatura: cuerpo?.datos?.miniatura ?? url,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("No se pudo subir la portada. Revisa tu conexión.", 0);
  } finally {
    clearTimeout(temporizador);
  }
}

export function cargarRepartos(token: string, signal?: AbortSignal) {
  return apiDatos<RepartosMensajero>("/api/mensajero/pedidos", undefined, {
    token,
    signal,
  });
}

export function cogerPedido(token: string, pedidoId: string) {
  return apiPost<{ datos: { asignado: boolean } }>(
    `/api/mensajero/pedidos/${pedidoId}`,
    {},
    { token },
  );
}

export function avanzarReparto(
  token: string,
  pedidoId: string,
  estado: EstadoPedido,
  cobrado?: boolean,
) {
  return apiPatch<{ datos: { incidencia: boolean } }>(
    `/api/mensajero/pedidos/${pedidoId}`,
    { estado, cobrado },
    { token },
  );
}

export function cargarPanelAdmin(token: string, signal?: AbortSignal) {
  return apiDatos<PanelAdmin>("/api/admin/panel", undefined, { token, signal });
}

export function resolverSolicitud(
  token: string,
  usuarioId: string,
  accion: "aprobar" | "rechazar",
  extras?: { municipioId?: string; motivo?: string },
) {
  return apiPatch<{ datos: { ok: boolean } }>(
    `/api/admin/solicitudes/${usuarioId}`,
    { accion, ...extras },
    { token },
  );
}

export function verificarNegocioAdmin(
  token: string,
  negocioId: string,
  accion: "verificar" | "rechazar",
  motivo?: string,
) {
  return apiPatch<{ datos: { ok: boolean } }>(
    `/api/admin/negocios/${negocioId}`,
    { accion, motivo },
    { token },
  );
}

/** Oculta o vuelve a mostrar un negocio. */
export function suspenderNegocioAdmin(
  token: string,
  negocioId: string,
  accion: "suspender" | "reactivar",
  motivo?: string,
) {
  return apiPatch<{ datos: { ok: boolean } }>(
    `/api/admin/negocios/${negocioId}`,
    { accion, motivo },
    { token },
  );
}

export function obtenerNegocioAdmin(
  token: string,
  negocioId: string,
  signal?: AbortSignal,
) {
  return apiDatos<NegocioEditable>(
    `/api/admin/negocios/${negocioId}`,
    undefined,
    { token, signal },
  );
}

export function actualizarNegocioAdmin(
  token: string,
  negocioId: string,
  datos: NuevoNegocio,
) {
  return apiPut<{ datos: { actualizado: boolean } }>(
    `/api/admin/negocios/${negocioId}`,
    datos,
    { token },
  );
}

export function accionPedidoAdmin(
  token: string,
  pedidoId: string,
  accion: "cancelar" | "liberar" | "avanzar",
  extras?: { estado?: EstadoPedido; motivo?: string },
) {
  return apiPatch<{ datos: Record<string, unknown> }>(
    `/api/admin/pedidos/${pedidoId}`,
    { accion, ...extras },
    { token },
  );
}

export function accionUsuarioAdmin(
  token: string,
  usuarioId: string,
  accion: "suspender" | "reactivar" | "otorgar_rol" | "quitar_rol",
  rol?: string,
) {
  return apiPatch<{ datos: { ok: boolean } }>(
    `/api/admin/usuarios/${usuarioId}`,
    { accion, rol },
    { token },
  );
}

export function cargarSuscripcionesAdmin(token: string, signal?: AbortSignal) {
  return apiDatos<SuscripcionesAdmin>("/api/admin/suscripciones", undefined, {
    token,
    signal,
  });
}

export function asignarPlanAdmin(token: string, datos: DatosAsignacionPlan) {
  return apiPost<{ datos: { suscripcion: Suscripcion } }>(
    "/api/admin/suscripciones",
    datos,
    { token },
  );
}

export function guardarConfigAdmin(
  token: string,
  configuracion: ConfiguracionPedido,
) {
  return apiPatch<{ datos: { ok: boolean } }>(
    "/api/admin/configuracion",
    configuracion,
    { token },
  );
}

export type EstadoProducto = "disponible" | "encargo" | "vitrina" | "agotado";

export type ProductoPropio = {
  id: string;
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

export type DatosProductoPropio = {
  nombre: string;
  descripcion: string;
  precio: string;
  descuento: string;
  categoriaId: string;
  monedaId: string;
  estado: EstadoProducto;
  imagen: string | null;
};

export type ServicioPropio = {
  id: string;
  negocioId: string;
  nombre: string;
  descripcion: string | null;
  precio: number | null;
  monedaId: string;
  moneda: string;
  duracionMinutos: number | null;
  descuento: number | null;
  destacado: boolean;
  disponible: boolean;
  categoriaId: string;
  categoria: string;
  grupo: string | null;
};

export type DatosServicioPropio = {
  nombre: string;
  descripcion: string;
  precio: string;
  descuento: string;
  duracionMinutos: string;
  categoriaId: string;
  monedaId: string;
  disponible: boolean;
};

export type ModalidadEmpleo = "presencial" | "remoto" | "hibrido";

export type OfertaPropia = {
  id: string;
  negocioId: string;
  negocio: string;
  puesto: string;
  tipo: string;
  modalidad: ModalidadEmpleo | null;
  descripcion: string;
  salarioMinimo: number | null;
  salarioMaximo: number | null;
  monedaId: string;
  moneda: string;
  vacantes: number | null;
  experiencia: string | null;
  horario: string | null;
  fechaLimite: string | null;
  activa: boolean;
  requisitos: string[];
  beneficios: string[];
};

export type DatosOfertaPropia = {
  negocioId: string;
  puesto: string;
  tipo: string;
  modalidad: string;
  descripcion: string;
  salarioMinimo: string;
  salarioMaximo: string;
  monedaId: string;
  vacantes: string;
  experiencia: string;
  horario: string;
  fechaLimite: string;
  requisitos: string;
  beneficios: string;
};

export type EventoPropio = {
  id: string;
  negocioId: string;
  negocio: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string | null;
  ubicacion: string;
  precio: number | null;
  descuento: number | null;
  monedaId: string;
  moneda: string;
  imagen: string | null;
  creadoEn: string;
};

export type DatosEventoPropio = {
  negocioId: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string;
  ubicacion: string;
  precio: string;
  descuento: string;
  monedaId: string;
  imagen: string | null;
};

export type NegocioEditable = NuevoNegocio & {
  id: string;
  slug: string;
  municipio: string;
  estadoVerificacion: NegocioPropio["estadoVerificacion"];
  portada: string | null;
  suspendido: boolean;
  motivoSuspension: string | null;
};

export type OpcionCatalogo = { id: string; nombre: string };

export type CatalogosEmpresario = {
  categoriasProducto: OpcionCatalogo[];
  categoriasServicio: (OpcionCatalogo & { grupo: string | null })[];
  monedas: { id: string; codigo: string; nombre: string }[];
};

export function obtenerNegocioPropio(
  token: string,
  negocioId: string,
  signal?: AbortSignal,
) {
  return apiDatos<NegocioEditable>(
    `/api/empresario/negocios/${negocioId}`,
    undefined,
    { token, signal },
  );
}

export function actualizarNegocioPropio(
  token: string,
  negocioId: string,
  datos: NuevoNegocio,
) {
  return apiPatch<{ datos: { actualizado: boolean } }>(
    `/api/empresario/negocios/${negocioId}`,
    datos,
    { token },
  );
}

export function eliminarNegocioPropio(token: string, negocioId: string) {
  return apiDelete<{ datos: { eliminado: boolean } }>(
    `/api/empresario/negocios/${negocioId}`,
    undefined,
    { token },
  );
}

export function cargarCatalogosEmpresario(
  token: string,
  signal?: AbortSignal,
) {
  return apiDatos<CatalogosEmpresario>("/api/catalogos/empresario", undefined, {
    token,
    signal,
  });
}

export function listarProductosPropios(
  token: string,
  negocioId: string,
  signal?: AbortSignal,
) {
  return apiDatos<ProductoPropio[]>(
    `/api/empresario/negocios/${negocioId}/productos`,
    undefined,
    { token, signal },
  );
}

export function crearProductoPropio(
  token: string,
  negocioId: string,
  datos: DatosProductoPropio,
) {
  return apiPost<{ datos: ProductoPropio }>(
    `/api/empresario/negocios/${negocioId}/productos`,
    datos,
    { token },
  );
}

export function actualizarProductoPropio(
  token: string,
  productoId: string,
  datos: DatosProductoPropio,
) {
  return apiPut<{ datos: ProductoPropio }>(
    `/api/empresario/productos/${productoId}`,
    datos,
    { token },
  );
}

export function cambiarEstadoProductoPropio(
  token: string,
  productoId: string,
  estado: EstadoProducto,
) {
  return apiPatch<{ datos: { estado: EstadoProducto } }>(
    `/api/empresario/productos/${productoId}`,
    { estado },
    { token },
  );
}

export function eliminarProductoPropio(token: string, productoId: string) {
  return apiDelete<{ datos: { eliminado: boolean } }>(
    `/api/empresario/productos/${productoId}`,
    undefined,
    { token },
  );
}

export function listarServiciosPropios(
  token: string,
  negocioId: string,
  signal?: AbortSignal,
) {
  return apiDatos<ServicioPropio[]>(
    `/api/empresario/negocios/${negocioId}/servicios`,
    undefined,
    { token, signal },
  );
}

export function crearServicioPropio(
  token: string,
  negocioId: string,
  datos: DatosServicioPropio,
) {
  return apiPost<{ datos: ServicioPropio }>(
    `/api/empresario/negocios/${negocioId}/servicios`,
    datos,
    { token },
  );
}

export function actualizarServicioPropio(
  token: string,
  servicioId: string,
  datos: DatosServicioPropio,
) {
  return apiPut<{ datos: ServicioPropio }>(
    `/api/empresario/servicios/${servicioId}`,
    datos,
    { token },
  );
}

export function cambiarDisponibleServicioPropio(
  token: string,
  servicioId: string,
  disponible: boolean,
) {
  return apiPatch<{ datos: { disponible: boolean } }>(
    `/api/empresario/servicios/${servicioId}`,
    { disponible },
    { token },
  );
}

export function eliminarServicioPropio(token: string, servicioId: string) {
  return apiDelete<{ datos: { eliminado: boolean } }>(
    `/api/empresario/servicios/${servicioId}`,
    undefined,
    { token },
  );
}

export function listarEmpleosPropios(token: string, signal?: AbortSignal) {
  return apiDatos<OfertaPropia[]>("/api/empresario/empleos", undefined, {
    token,
    signal,
  });
}

export function crearEmpleoPropio(
  token: string,
  datos: DatosOfertaPropia,
) {
  return apiPost<{ datos: OfertaPropia }>("/api/empresario/empleos", datos, {
    token,
  });
}

export function actualizarEmpleoPropio(
  token: string,
  ofertaId: string,
  datos: DatosOfertaPropia,
) {
  return apiPut<{ datos: OfertaPropia }>(
    `/api/empresario/empleos/${ofertaId}`,
    datos,
    { token },
  );
}

export function cambiarActivaEmpleoPropio(
  token: string,
  ofertaId: string,
  activa: boolean,
) {
  return apiPatch<{ datos: { activa: boolean } }>(
    `/api/empresario/empleos/${ofertaId}`,
    { activa },
    { token },
  );
}

export function eliminarEmpleoPropio(token: string, ofertaId: string) {
  return apiDelete<{ datos: { eliminada: boolean } }>(
    `/api/empresario/empleos/${ofertaId}`,
    undefined,
    { token },
  );
}

export function listarEventosPropios(token: string, signal?: AbortSignal) {
  return apiDatos<EventoPropio[]>("/api/empresario/eventos", undefined, {
    token,
    signal,
  });
}

export function crearEventoPropio(
  token: string,
  datos: DatosEventoPropio,
) {
  return apiPost<{ datos: EventoPropio }>("/api/empresario/eventos", datos, {
    token,
  });
}

export function actualizarEventoPropio(
  token: string,
  eventoId: string,
  datos: DatosEventoPropio,
) {
  return apiPut<{ datos: EventoPropio }>(
    `/api/empresario/eventos/${eventoId}`,
    datos,
    { token },
  );
}

export function eliminarEventoPropio(token: string, eventoId: string) {
  return apiDelete<{ datos: { eliminado: boolean } }>(
    `/api/empresario/eventos/${eventoId}`,
    undefined,
    { token },
  );
}

async function subirImagenEmpresario(
  token: string,
  ruta: string,
  imagen: ImagenElegida,
): Promise<ImagenSubida> {
  const formulario = new FormData();

  if (Platform.OS === "web" && imagen.archivo) {
    formulario.append("archivo", imagen.archivo);
  } else {
    formulario.append("archivo", {
      uri: imagen.uri,
      name: imagen.nombre,
      type: imagen.tipo,
    } as unknown as Blob);
  }

  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), 40000);

  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formulario,
      signal: control.signal,
    });

    const cuerpo = (await respuesta.json().catch(() => null)) as {
      datos?: { url?: string; miniatura?: string };
      error?: string;
    } | null;

    if (!respuesta.ok) {
      throw new ApiError(
        cuerpo?.error ?? "No se pudo subir la imagen.",
        respuesta.status,
      );
    }

    const url = cuerpo?.datos?.url;

    if (!url) throw new ApiError("El servidor no devolvió la imagen.", 500);

    return {
      url,
      miniatura: cuerpo?.datos?.miniatura ?? url,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("No se pudo subir la imagen. Revisa tu conexión.", 0);
  } finally {
    clearTimeout(temporizador);
  }
}

export function subirImagenProducto(token: string, imagen: ImagenElegida) {
  return subirImagenEmpresario(token, "/api/empresario/productos/imagen", imagen);
}

export function subirImagenEvento(token: string, imagen: ImagenElegida) {
  return subirImagenEmpresario(token, "/api/empresario/eventos/imagen", imagen);
}
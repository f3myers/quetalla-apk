import type { EstadoPedido } from "@/shared/types/orders";

/** Importe agregado en una moneda concreta; nunca se suman monedas distintas. */
export type ImportePorMoneda = {
  moneda: string;
  total: number;
};

export type StatsComprador = {
  resumen: {
    pedidos: number;
    enCurso: number;
    entregados: number;
    cancelados: number;
    favoritos: number;
  };
  /** Últimos seis meses, incluido el actual. */
  porMes: { mes: string; pedidos: number }[];
  estados: { estado: EstadoPedido; total: number }[];
  /** Solo pedidos entregados: lo que aún no llegó no es gasto consumado. */
  gastoPorMoneda: ImportePorMoneda[];
  topNegocios: { nombre: string; slug: string; pedidos: number }[];
  consejos: string[];
};

export type StatsEmpresario = {
  totales: {
    pedidos: number;
    unidades: number;
    clientes: number;
  };
  ingresosPorMoneda: ImportePorMoneda[];
  /** Últimos catorce días, con los días sin ventas a cero. */
  porDia: { fecha: string; pedidos: number; unidades: number }[];
  topProductos: { nombre: string; unidades: number }[];
  porNegocio: {
    id: string;
    nombre: string;
    slug: string;
    pedidos: number;
    unidades: number;
    ingresos: ImportePorMoneda[];
  }[];
  /** Ritmo de los últimos 14 días llevado a 30: es una estimación. */
  proyeccion30d: ImportePorMoneda[];
  inventario: {
    disponibles: number;
    agotados: number;
    vitrina: number;
    encargo: number;
  };
  consejos: string[];
};

export type StatsMensajero = {
  totales: {
    entregas: number;
    enCurso: number;
    canceladas: number;
    cobrosPendientes: number;
  };
  tiempoMedioMin: number | null;
  ingresosPorMoneda: ImportePorMoneda[];
  ingresos14dPorMoneda: ImportePorMoneda[];
  porDia: { fecha: string; entregas: number }[];
  estados: { estado: string; total: number }[];
  consejos: string[];
};

export type RolEstadisticas = "comprador" | "empresario" | "mensajero";

export type Estadisticas = {
  /** Pestañas disponibles según los roles activos de la cuenta. */
  roles: RolEstadisticas[];
  activo: RolEstadisticas;
  comprador: StatsComprador | null;
  empresario: StatsEmpresario | null;
  mensajero: StatsMensajero | null;
};

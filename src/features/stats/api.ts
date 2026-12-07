import { apiDatos } from "@/services/api";

export type RolEstadisticas = "comprador" | "empresario" | "mensajero";

export type ImportePorMoneda = { moneda: string; total: number };

export type StatsComprador = {
  resumen: {
    pedidos: number;
    enCurso: number;
    entregados: number;
    cancelados: number;
    favoritos: number;
  };
  porMes: { mes: string; pedidos: number }[];
  estados: { estado: string; total: number }[];
  gastoPorMoneda: ImportePorMoneda[];
  topNegocios: { nombre: string; slug: string; pedidos: number }[];
  consejos: string[];
};

export type StatsEmpresario = {
  totales: { pedidos: number; unidades: number; clientes: number };
  ingresosPorMoneda: ImportePorMoneda[];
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

export type Estadisticas = {
  roles: RolEstadisticas[];
  activo: RolEstadisticas;
  comprador: StatsComprador | null;
  empresario: StatsEmpresario | null;
  mensajero: StatsMensajero | null;
};

export function cargarEstadisticas(
  token: string,
  rol?: RolEstadisticas,
  signal?: AbortSignal,
) {
  return apiDatos<Estadisticas>(
    "/api/estadisticas",
    rol ? { rol } : undefined,
    { token, signal },
  );
}
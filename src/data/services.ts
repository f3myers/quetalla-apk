
export type ServicioMock = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  moneda: string;
  duracionMinutos: number;
  descuento?: number;
  categoria: string;
  negocio: string;
  negocioSlug: string;
  destacado?: boolean;
  /** Foto opcional; sin ella la tarjeta usa el icono de su categoría. */
  imagen?: string | null;
};

/**
 * Servicios de muestra para el escaparate de inicio y Explorar, igual que
 * `productosMock`. La ficha de cada negocio sigue leyendo los servicios
 * reales de la base.
 */
export const serviciosMock: ServicioMock[] = [
  {
    id: "sv-001",
    nombre: "Corte y peinado a tu estilo",
    descripcion: "Corte personalizado con lavado, secado y peinado final.",
    precio: 800,
    moneda: "CUP",
    duracionMinutos: 45,
    categoria: "Cortes de cabello",
    negocio: "Barbería El Vedado",
    negocioSlug: "barberia-el-vedado",
    destacado: true,
  },
  {
    id: "sv-002",
    nombre: "Manicure semipermanente",
    descripcion: "Preparación, esmaltado en gel y acabado con brillo duradero.",
    precio: 950,
    moneda: "CUP",
    duracionMinutos: 60,
    categoria: "Manicure",
    negocio: "Nails Studio Habana",
    negocioSlug: "nails-studio-habana",
  },
  {
    id: "sv-003",
    nombre: "Reparación de aire acondicionado",
    descripcion: "Diagnóstico, recarga de gas y revisión completa del equipo.",
    precio: 2500,
    moneda: "CUP",
    duracionMinutos: 90,
    categoria: "Reparación de aires",
    negocio: "ClimaVedado",
    negocioSlug: "climavedado",
    destacado: true,
  },
  {
    id: "sv-004",
    nombre: "Plomería urgente 24 h",
    descripcion: "Fugas, obstrucciones e instalaciones con atención el mismo día.",
    precio: 1800,
    moneda: "CUP",
    duracionMinutos: 60,
    categoria: "Plomería",
    negocio: "Servicios Delta",
    negocioSlug: "servicios-delta",
  },
  {
    id: "sv-005",
    nombre: "Clases de inglés conversacional",
    descripcion: "Grupos reducidos con práctica oral desde la primera clase.",
    precio: 1500,
    moneda: "CUP",
    duracionMinutos: 60,
    categoria: "Clases de inglés",
    negocio: "Academia Habana Bilingüe",
    negocioSlug: "academia-habana-bilingue",
    destacado: true,
  },
  {
    id: "sv-006",
    nombre: "DJ y sonido para fiestas",
    descripcion: "Equipo profesional, iluminación y selección musical a tu gusto.",
    precio: 4500,
    moneda: "CUP",
    duracionMinutos: 180,
    categoria: "DJ y sonido",
    negocio: "Sonido 23",
    negocioSlug: "sonido-23",
  },
  {
    id: "sv-007",
    nombre: "Limpieza profunda del hogar",
    descripcion: "Pisos, cocina, baños y desinfección completa con productos propios.",
    precio: 2200,
    moneda: "CUP",
    duracionMinutos: 120,
    categoria: "Limpieza profunda",
    negocio: "Brillo Total",
    negocioSlug: "brillo-total",
  },
  {
    id: "sv-008",
    nombre: "Mecánica general y diagnóstico",
    descripcion: "Revisión de motor, frenos y suspensión con presupuesto claro.",
    precio: 1600,
    moneda: "CUP",
    duracionMinutos: 90,
    categoria: "Mecánica general",
    negocio: "Taller La Rampa",
    negocioSlug: "taller-la-rampa",
  },
  {
    id: "sv-009",
    nombre: "Entrenamiento personal",
    descripcion: "Plan a medida con seguimiento de fuerza y acondicionamiento.",
    precio: 1400,
    moneda: "CUP",
    duracionMinutos: 60,
    categoria: "Entrenamiento personal",
    negocio: "Fit Habana",
    negocioSlug: "fit-habana",
  },
  {
    id: "sv-010",
    nombre: "Maquillaje profesional",
    descripcion: "Maquillaje para eventos, novias y sesiones fotográficas.",
    precio: 1800,
    moneda: "CUP",
    duracionMinutos: 75,
    descuento: 15,
    categoria: "Maquillaje profesional",
    negocio: "Glam Studio",
    negocioSlug: "glam-studio",
    destacado: true,
  },
  {
    id: "sv-011",
    nombre: "Decoración de cumpleaños",
    descripcion: "Montaje temático con globos, mesas dulces e iluminación.",
    precio: 3500,
    moneda: "CUP",
    duracionMinutos: 240,
    categoria: "Decoración de cumpleaños",
    negocio: "Fiesta Perfecta",
    negocioSlug: "fiesta-perfecta",
  },
  {
    id: "sv-012",
    nombre: "Clases de baile para parejas",
    descripcion: "Salsa, casino y son en clases prácticas para dos personas.",
    precio: 1000,
    moneda: "CUP",
    duracionMinutos: 90,
    categoria: "Clases de baile",
    negocio: "Ritmo Cubano",
    negocioSlug: "ritmo-cubano",
  },
  {
    id: "sv-013",
    nombre: "Carpintería a medida",
    descripcion: "Muebles y arreglos de madera diseñados para tu espacio.",
    precio: 3000,
    moneda: "CUP",
    duracionMinutos: 180,
    categoria: "Carpintería",
    negocio: "Madera Viva",
    negocioSlug: "madera-viva",
  },
];

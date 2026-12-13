import type { Plan } from "@/types/plan";

/**
 * Planes de QuéTalla.
 * Los importes son de referencia: se cambian aquí y se ven en toda la app.
 * El cobro todavía no se hace desde la app; un administrador activa el plan.
 *
 * Los periodos largos bajan el precio por mes:
 * - Semestral: 10 % menos que pagar 6 meses.
 * - Anual: 20 % menos que pagar 12 meses.
 */
export const PLANES: Plan[] = [
  {
    clave: "comprador",
    nombre: "Gratis",
    publico: "comprador",
    resumen:
      "Para quien compra, guarda favoritos y sigue sus pedidos. Siempre gratis.",
    moneda: "CUP",
    precioTexto: "Sin costo",
    // 0 = no puede publicar: el plan Gratis es solo para comprar.
    limites: {
      negocios: 0,
      productos: 0,
      empleos: 0,
      eventos: 0,
    },
    beneficios: [
      { texto: "Explorar negocios, productos, servicios, empleos y eventos", incluido: true },
      { texto: "Favoritos guardados en tu cuenta", incluido: true },
      { texto: "Carrito y pedidos con reparto", incluido: true },
      { texto: "Reseñas de los negocios que visitas", incluido: true },
      { texto: "Avisos de tus pedidos", incluido: true },
      { texto: "Publicar un negocio", incluido: false },
    ],
    accion: { etiqueta: "Empezar gratis", ruta: "/registro" },
  },
  {
    clave: "negocio",
    nombre: "Negocio",
    publico: "empresario",
    resumen:
      "Para publicar tu negocio y lo que vendes, con una ficha y un catálogo corto.",
    moneda: "CUP",
    precios: {
      mensual: 500,
      semestral: 2700,
      anual: 4800,
    },
    pago: true,
    limites: {
      negocios: 1,
      productos: 20,
      empleos: 2,
      eventos: 2,
    },
    beneficios: [
      { texto: "Ficha de negocio en Explorar y en tu municipio", incluido: true },
      { texto: "Hasta 20 productos con precio y fotos", incluido: true },
      { texto: "Hasta 2 empleos y 2 eventos al mes", incluido: true },
      { texto: "Estadísticas del negocio", incluido: true },
      { texto: "Reseñas y verificación de negocio", incluido: true },
      { texto: "Aparecer destacado en el inicio", incluido: false },
    ],
    accion: { etiqueta: "Elegir Negocio", ruta: "/cuenta" },
    rolRequerido: "empresario",
  },
  {
    clave: "negocio-pro",
    nombre: "Negocio Pro",
    publico: "empresario",
    resumen:
      "Para negocios con catálogo grande que quieren salir primero y vender más.",
    moneda: "CUP",
    precios: {
      mensual: 1000,
      semestral: 5400,
      anual: 9600,
    },
    destacado: true,
    pago: true,
    limites: {
      negocios: 2,
      productos: null,
      empleos: 6,
      eventos: 6,
    },
    beneficios: [
      { texto: "Todo lo del plan Negocio", incluido: true },
      { texto: "Productos sin límite", incluido: true },
      { texto: "Hasta 2 fichas de negocio", incluido: true },
      { texto: "Hasta 6 empleos y 6 eventos al mes", incluido: true },
      { texto: "Tu negocio destacado en el inicio", incluido: true },
      { texto: "Primero en los resultados de tu municipio", incluido: true },
    ],
    accion: { etiqueta: "Elegir Negocio Pro", ruta: "/cuenta" },
    rolRequerido: "empresario",
  },
  {
    clave: "mensajero",
    nombre: "Mensajero",
    publico: "mensajero",
    resumen: "Para repartir pedidos en tu municipio. Sin costo.",
    moneda: "CUP",
    precioTexto: "Sin costo",
    // 0 = no puede publicar: el plan Mensajero es solo para repartir.
    limites: {
      negocios: 0,
      productos: 0,
      empleos: 0,
      eventos: 0,
    },
    beneficios: [
      { texto: "Ver los pedidos disponibles de tu municipio", incluido: true },
      { texto: "Coger y cerrar repartos desde tu panel", incluido: true },
      { texto: "Estadísticas de entregas e ingresos", incluido: true },
      { texto: "Avisos de nuevos pedidos", incluido: true },
      { texto: "Publicar un negocio", incluido: false },
    ],
    accion: { etiqueta: "Solicitar ser mensajero", ruta: "/perfil" },
    rolRequerido: "mensajero",
  },
];

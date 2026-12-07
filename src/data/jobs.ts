export type TipoEmpleo =
  | "tiempo_completo"
  | "medio_tiempo"
  | "temporal"
  | "practicas";

export type ModalidadEmpleo = "presencial" | "remoto" | "hibrido";

export type EmpleoMock = {
  id: string;
  slug: string;
  titulo: string;
  empresa: string;
  empresaSlug?: string;
  ubicacion: string;
  salario?: string;
  tipo: TipoEmpleo;
  modalidad?: ModalidadEmpleo;
  descripcion?: string;
  publicado?: string;
  destacado?: boolean;
  requisitos?: string[];
  beneficios?: string[];
  vacantes?: number;
  experiencia?: string;
  jornada?: string;
  whatsapp?: string;
};

export const empleosMock: EmpleoMock[] = [
  {
    id: "1",
    slug: "chef-cocina-la-mar",
    titulo: "Chef de cocina",
    empresa: "Restaurante La Mar",
    empresaSlug: "restaurante-la-mar",
    ubicacion: "Vedado, La Habana",
    salario: "25.000 CUP",
    tipo: "tiempo_completo",
    modalidad: "presencial",
    descripcion:
      "Buscamos chef con experiencia en cocina criolla y mariscos para liderar nuestro equipo de cocina.",
    publicado: "2026-09-28",
    destacado: true,
    requisitos: [
      "Experiencia mínima de 3 años en cocina",
      "Conocimiento de cocina criolla y marina",
      "Capacidad de liderazgo y organización",
      "Disponibilidad para horarios rotativos",
    ],
    beneficios: ["Comida incluida", "Propinas", "Vacaciones pagadas"],
    vacantes: 1,
    experiencia: "3+ años",
    jornada: "Tiempo completo",
    whatsapp: "+53 5555 1111",
  },
  {
    id: "2",
    slug: "barista-cafe-aroma",
    titulo: "Barista",
    empresa: "Café Aroma",
    empresaSlug: "cafe-aroma",
    ubicacion: "Miramar, La Habana",
    salario: "15.000 CUP",
    tipo: "medio_tiempo",
    modalidad: "presencial",
    descripcion:
      "Únete a nuestro equipo como barista. Valoramos actitud y ganas de aprender sobre café de especialidad.",
    publicado: "2026-09-30",
    requisitos: [
      "Experiencia previa deseable",
      "Excelente atención al cliente",
      "Disponibilidad fines de semana",
    ],
    beneficios: ["Café gratis", "Ambiente agradable"],
    vacantes: 2,
    experiencia: "Sin experiencia",
    jornada: "Medio tiempo",
    whatsapp: "+53 5555 2222",
  },
  {
    id: "3",
    slug: "vendedor-boutique-luna",
    titulo: "Vendedor/a de tienda",
    empresa: "Boutique Luna",
    empresaSlug: "boutique-luna",
    ubicacion: "Centro Habana, La Habana",
    salario: "12.000 CUP + comisión",
    tipo: "tiempo_completo",
    modalidad: "presencial",
    descripcion:
      "Buscamos vendedor con don de gente y pasión por la moda para nuestra tienda de diseñadores cubanos.",
    publicado: "2026-09-25",
    destacado: true,
    requisitos: [
      "Experiencia en ventas",
      "Buena presencia",
      "Conocimiento de moda",
      "Manejo de redes sociales",
    ],
    beneficios: ["Comisión por ventas", "Descuento en tienda"],
    vacantes: 1,
    experiencia: "1+ año",
    jornada: "Tiempo completo",
    whatsapp: "+53 5555 3333",
  },
  {
    id: "4",
    slug: "recepcionista-hotel-colonial",
    titulo: "Recepcionista",
    empresa: "Hotel Colonial",
    empresaSlug: "hotel-colonial",
    ubicacion: "Habana Vieja, La Habana",
    salario: "18.000 CUP",
    tipo: "tiempo_completo",
    modalidad: "presencial",
    descripcion:
      "Hotel boutique en el corazón de La Habana Vieja busca recepcionista con inglés fluido.",
    publicado: "2026-09-20",
    requisitos: [
      "Inglés fluido (imprescindible)",
      "Experiencia en hotelería",
      "Excelente presencia y comunicación",
      "Disponibilidad turnos rotativos",
    ],
    beneficios: ["Comida incluida", "Alojamiento opcional", "Propinas"],
    vacantes: 2,
    experiencia: "2+ años",
    jornada: "Tiempo completo",
    whatsapp: "+53 5555 4444",
  },
  {
    id: "5",
    slug: "desarrollador-web-tecnocuba",
    titulo: "Desarrollador web full-stack",
    empresa: "TecnoCuba",
    empresaSlug: "tecnocuba",
    ubicacion: "Remoto",
    salario: "500 USD",
    tipo: "tiempo_completo",
    modalidad: "remoto",
    descripcion:
      "Buscamos desarrollador full-stack con experiencia en React y Node.js para proyecto internacional.",
    publicado: "2026-09-29",
    destacado: true,
    requisitos: [
      "Experiencia con React y Node.js",
      "Manejo de TypeScript",
      "Conocimiento de PostgreSQL",
      "Inglés técnico",
    ],
    beneficios: [
      "100% remoto",
      "Pago en USD",
      "Horario flexible",
      "Formación continua",
    ],
    vacantes: 1,
    experiencia: "2+ años",
    jornada: "Tiempo completo",
    whatsapp: "+53 5555 5555",
  },
  {
    id: "6",
    slug: "mesero-paladar-zaguan",
    titulo: "Mesero/a",
    empresa: "Paladar El Zaguán",
    empresaSlug: "paladar-el-zaguan",
    ubicacion: "Vedado, La Habana",
    salario: "10.000 CUP + propinas",
    tipo: "medio_tiempo",
    modalidad: "presencial",
    descripcion:
      "Paladar en Vedado busca meseros con experiencia para turnos de noche.",
    publicado: "2026-09-27",
    requisitos: [
      "Experiencia en atención al cliente",
      "Disponibilidad nocturna",
      "Buena presencia",
    ],
    beneficios: ["Propinas", "Comida incluida"],
    vacantes: 3,
    experiencia: "1+ año",
    jornada: "Medio tiempo",
    whatsapp: "+53 5555 6666",
  },
];
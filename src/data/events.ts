export type EventItem = {
  id?: string;
  title: string;
  description?: string;
  image?: string;
  date: string;
  time?: string;
  location?: string;
  price?: number;
  /** Descuento de oferta en porcentaje (0-100). */
  descuento?: number;
  currency?: string;
  category?: string;
  tags?: string[];
  destacado?: boolean;
};

export const EVENTOS: EventItem[] = [
  {
    id: "ev-001",
    title: "Noche de Jazz en La Habana",
    description:
      "Una velada íntima con los mejores exponentes del jazz cubano. Presentaciones en vivo, jam session abierta y barra de cócteles durante toda la noche.",
    image:
      "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&q=80",
    date: "2026-10-18",
    time: "20:00",
    location: "Teatro Bertolt Brecht",
    price: 500,
    currency: "CUP",
    category: "Concierto",
    tags: ["Jazz", "Música en vivo", "Cócteles"],
  },
  {
    id: "ev-002",
    title: "Festival Gastronómico Habana Sabor",
    description:
      "Más de 30 restaurantes y food trucks reunidos en una sola plaza. Degustaciones, clases de cocina en vivo y música para toda la familia.",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
    date: "2026-10-25",
    time: "11:00",
    location: "Parque Almendares",
    price: 0,
    currency: "CUP",
    category: "Gastronomía",
    tags: ["Comida", "Familiar", "Aire libre"],
  },
  {
    id: "ev-003",
    title: "Taller de Fotografía Urbana",
    description:
      "Aprende composición, luz natural y edición móvil recorriendo las calles del Vedado. Incluye material didáctico y práctica guiada.",
    image:
      "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800&q=80",
    date: "2026-11-02",
    time: "09:30",
    location: "Centro Cultural Vedado",
    price: 1200,
    currency: "CUP",
    category: "Taller",
    tags: ["Fotografía", "Práctica", "Principiantes"],
  },
  {
    id: "ev-004",
    title: "Conferencia Tech Cuba 2026",
    description:
      "Un encuentro para desarrolladores, emprendedores y estudiantes. Charlas sobre IA, desarrollo web, startups y el futuro digital de la isla.",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    date: "2026-11-08",
    time: "10:00",
    location: "Hotel Nacional",
    price: 2500,
    currency: "CUP",
    category: "Conferencia",
    tags: ["Tecnología", "IA", "Startups"],
  },
  {
    id: "ev-005",
    title: "Encuentro de Emprendedores",
    description:
      "Networking distendido entre dueños de negocios locales, freelancers e inversores. Ronda de presentaciones rápidas y espacio para alianzas.",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80",
    date: "2026-11-14",
    time: "18:30",
    location: "Coworking 23",
    price: 800,
    currency: "CUP",
    category: "Networking",
    tags: ["Emprendimiento", "Negocios", "Alianzas"],
  },
  {
    id: "ev-006",
    title: "Fiesta Retro Años 90",
    description:
      "La mejor música de los 90, DJ invitados, concurso de disfraces y barra abierta durante la primera hora.",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80",
    date: "2026-11-21",
    time: "22:00",
    location: "Club Submarino Amarillo",
    price: 1500,
    currency: "CUP",
    category: "Fiesta",
    tags: ["Música", "DJ", "Baile"],
  },
  {
    id: "ev-007",
    title: "Maratón Nocturno 10K",
    description:
      "Carrera nocturna por el Malecón con categorías para todas las edades. Incluye kit del corredor, hidratación y medalla al finalizar.",
    image:
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&q=80",
    date: "2026-11-28",
    time: "19:00",
    location: "Malecón Habanero",
    price: 600,
    currency: "CUP",
    category: "Deporte",
    tags: ["Running", "Nocturno", "Familiar"],
  },
  {
    id: "ev-008",
    title: "Feria de Arte Independiente",
    description:
      "Exposición y venta de obras de artistas emergentes cubanos. Pintura, escultura, ilustración y arte digital en un mismo espacio.",
    image:
      "https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?w=800&q=80",
    date: "2026-12-05",
    time: "16:00",
    location: "Fábrica de Arte Cubano",
    price: 0,
    currency: "CUP",
    category: "Festival",
    tags: ["Arte", "Exposición", "Cultura"],
  },
];
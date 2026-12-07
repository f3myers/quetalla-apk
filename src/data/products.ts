
import type { EstadoProducto } from "@/types/product";

export type ProductoMock = {
  id: string;
  slug: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  moneda: string;
  imagen: string;
  categoria: string;
  negocio: string;
  negocioSlug: string;
  rating?: string;
  resenas?: string;
  estado: EstadoProducto;
  destacado?: boolean;
};

/**
 * Sin fotos definitivas todavía: `imagen` vacía hace que las tarjetas muestren
 * un marcador con el icono de la categoría en lugar de una foto rota.
 */
export const productosMock: ProductoMock[] = [
  {
    id: "1",
    slug: "pizza-margarita",
    nombre: "Pizza Margarita",
    descripcion: "Masa madre, tomate fresco y mozzarella.",
    precio: 850,
    moneda: "CUP",
    imagen: "",
    categoria: "Pizzas",
    negocio: "Pizza Napoli",
    negocioSlug: "pizza-napoli",
    rating: "4.7",
    resenas: "42",
    estado: "disponible",
    destacado: true,
  },
  {
    id: "2",
    slug: "cafe-especialidad",
    nombre: "Café de especialidad",
    descripcion: "Grano 100% cubano, tueste medio.",
    precio: 350,
    moneda: "CUP",
    imagen: "",
    categoria: "Cafés",
    negocio: "Café Aroma",
    negocioSlug: "cafe-aroma",
    rating: "4.9",
    resenas: "124",
    estado: "disponible",
    destacado: true,
  },
  {
    id: "3",
    slug: "tarta-chocolate",
    nombre: "Tarta de chocolate",
    descripcion: "Bizcocho húmedo con ganache.",
    precio: 1200,
    moneda: "CUP",
    imagen: "",
    categoria: "Postres",
    negocio: "Dulce Encanto",
    negocioSlug: "dulce-encanto",
    rating: "5.0",
    resenas: "87",
    estado: "disponible",
  },
  {
    id: "4",
    slug: "camisa-lino",
    nombre: "Camisa de lino",
    descripcion: "Diseño cubano, talla M-L.",
    precio: 2500,
    moneda: "CUP",
    imagen: "",
    categoria: "Ropa",
    negocio: "Boutique Luna",
    negocioSlug: "boutique-luna",
    rating: "4.5",
    resenas: "18",
    estado: "disponible",
  },
  {
    id: "5",
    slug: "smartphone-xiaomi",
    nombre: "Xiaomi Redmi Note 13",
    descripcion: "128GB, cámara 108MP, nuevo.",
    precio: 180,
    moneda: "USD",
    imagen: "",
    categoria: "Móviles",
    negocio: "TecnoCuba",
    negocioSlug: "tecnocuba",
    rating: "4.8",
    resenas: "56",
    estado: "disponible",
    destacado: true,
  },
  {
    id: "6",
    slug: "perfume-importado",
    nombre: "Perfume importado",
    descripcion: "Fragancia femenina, 100ml.",
    precio: 45,
    moneda: "MLC",
    imagen: "",
    categoria: "Perfumes",
    negocio: "Boutique Luna",
    negocioSlug: "boutique-luna",
    rating: "4.6",
    resenas: "31",
    estado: "agotado",
  },
  {
    id: "7",
    slug: "mojito-casa",
    nombre: "Mojito de la casa",
    descripcion: "Ron, hierbabuena, lima y soda. Solo para mostrar.",
    precio: 500,
    moneda: "CUP",
    imagen: "",
    categoria: "Cócteles",
    negocio: "Café Aroma",
    negocioSlug: "cafe-aroma",
    rating: "4.9",
    resenas: "58",
    estado: "vitrina",
  },
];

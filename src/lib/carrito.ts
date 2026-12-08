import type { ProductoApi } from "@/services/catalogo";
import type { ProductoParaCarrito } from "@/features/cart/CartProvider";
import type { Negocio } from "@/types/business";

/**
 * Los productos de la ficha llegan de la base con `id` y sin `slug`: el
 * carrito usa el id como identificador estable en la app nativa.
 */
export function carritoDesdeProducto(
  producto: ProductoApi,
  negocio: Pick<Negocio, "nombre" | "slug">,
  precioFinal: number,
): ProductoParaCarrito {
  return {
    slug: producto.id,
    nombre: producto.nombre,
    precio: precioFinal,
    moneda: producto.moneda,
    imagen: producto.imagen ?? "",
    negocio: negocio.nombre,
    negocioSlug: negocio.slug,
  };
}

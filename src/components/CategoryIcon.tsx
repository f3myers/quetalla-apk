import {
  Coffee,
  Dumbbell,
  Hotel,
  Pill,
  Scissors,
  ShoppingBag,
  ShoppingCart,
  Store,
  UtensilsCrossed,
  Wine,
  type LucideIcon,
} from "lucide-react-native";
import { colors } from "@/theme";

/** Icono por slug de categoría, como en la web. */
const ICONOS: Record<string, LucideIcon> = {
  restaurantes: UtensilsCrossed,
  tiendas: ShoppingBag,
  cafeterias: Coffee,
  bares: Wine,
  hoteles: Hotel,
  supermercados: ShoppingCart,
  gimnasios: Dumbbell,
  farmacias: Pill,
  peluquerias: Scissors,
};

export function iconoCategoria(slug?: string | null): LucideIcon {
  return (slug && ICONOS[slug]) || Store;
}

export function CategoriaIcono({
  slug,
  size = 18,
  color = colors.brand600,
}: {
  slug?: string | null;
  size?: number;
  color?: string;
}) {
  const Icono = iconoCategoria(slug);

  return <Icono size={size} color={color} strokeWidth={2} />;
}

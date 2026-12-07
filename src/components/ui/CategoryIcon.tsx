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

export type TonoCategoria = { color: string; fondo: string };

/** Paleta variada por categoría: icono saturado sobre su tinte suave. */
const TONOS: Record<string, TonoCategoria> = {
  restaurantes: { color: "#ea580c", fondo: "#ffedd5" },
  tiendas: { color: "#db2777", fondo: "#fce7f3" },
  cafeterias: { color: "#b45309", fondo: "#fef3c7" },
  bares: { color: "#7c3aed", fondo: "#ede9fe" },
  hoteles: { color: "#0284c7", fondo: "#e0f2fe" },
  supermercados: { color: "#059669", fondo: "#d1fae5" },
  gimnasios: { color: "#dc2626", fondo: "#fee2e2" },
  farmacias: { color: "#0d9488", fondo: "#ccfbf1" },
  peluquerias: { color: "#c026d3", fondo: "#fae8ff" },
};

export function tonoCategoria(slug?: string | null): TonoCategoria {
  return (
    (slug && TONOS[slug]) || { color: colors.brand600, fondo: colors.brand50 }
  );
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

import { useRouter } from "expo-router";
import type { BottomTabBarProps } from "expo-router/tabs";
import {
  Heart,
  Home,
  Search,
  ShoppingCart,
  User,
  type LucideIcon,
} from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, fontSize, radius, shadows } from "@/theme";
import { useCarrito } from "@/features/cart/CartProvider";

const ICONOS: Record<string, LucideIcon> = {
  index: Home,
  explorar: Search,
  favoritos: Heart,
  cuenta: User,
};

const ETIQUETAS: Record<string, string> = {
  index: "Inicio",
  explorar: "Explorar",
  favoritos: "Favoritos",
  cuenta: "Cuenta",
};

/** Barra inferior: cuatro pestañas y el carrito en el centro. */
export default function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { unidades } = useCarrito();

  const rutas = state.routes.filter((ruta) => ICONOS[ruta.name]);
  const activo = state.routes[state.index]?.name;

  const tab = (indice: number) => {
    const ruta = rutas[indice];
    if (!ruta) return null;

    const seleccionado = activo === ruta.name;
    const Icono = ICONOS[ruta.name];

    return (
      <Pressable
        key={ruta.key}
        onPress={() => {
          if (!seleccionado) navigateToTab(ruta.key);
        }}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: seleccionado }}
        accessibilityLabel={ETIQUETAS[ruta.name]}
      >
        <View style={[styles.pastilla, seleccionado && styles.pastillaActiva]}>
          <Icono
            size={18}
            color={seleccionado ? colors.brand700 : colors.textSoft}
            strokeWidth={seleccionado ? 2.3 : 1.9}
          />
          <Text
            style={[styles.tabTexto, seleccionado && styles.tabTextoActivo]}
            numberOfLines={1}
          >
            {ETIQUETAS[ruta.name]}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.zona, { paddingBottom: Math.max(insets.bottom, 10) }]}
    >
      <View style={styles.barra}>
        {tab(0)}
        {tab(1)}

        <Pressable
          onPress={() => router.push("/carrito")}
          style={({ pressed }) => [styles.fab, pressed && styles.pulsado]}
          accessibilityRole="button"
          accessibilityLabel={
            unidades > 0
              ? `Carrito de compras, ${unidades} ${
                  unidades === 1 ? "artículo" : "artículos"
                }`
              : "Carrito de compras"
          }
        >
          <ShoppingCart size={21} color={colors.white} strokeWidth={2.2} />

          {unidades > 0 ? (
            <View style={styles.contador}>
              <Text style={styles.contadorTexto}>
                {unidades > 9 ? "9+" : unidades}
              </Text>
            </View>
          ) : null}
        </Pressable>

        {tab(2)}
        {tab(3)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zona: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingTop: 8,
    backgroundColor: "transparent",
  },
  barra: {
    height: 62,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors.white,
    ...shadows.floating,
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
  pastilla: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radius.md,
  },
  pastillaActiva: { backgroundColor: colors.brand50 },
  tabTexto: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.label,
    color: colors.textSoft,
  },
  tabTextoActivo: { fontFamily: fonts.bold, color: colors.brand700 },
  fab: {
    height: 50,
    width: 50,
    borderRadius: radius.pill,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -26,
    ...shadows.floating,
  },
  pulsado: { opacity: 0.9 },
  contador: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 19,
    height: 19,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.counter,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.white,
  },
  contadorTexto: {
    fontFamily: fonts.bold,
    fontSize: 9,
    lineHeight: 11,
    color: colors.white,
  },
});

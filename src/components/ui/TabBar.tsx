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
import {
  colors,
  fonts,
  fontSize,
  radius,
  shadows,
  violetAlpha,
  whiteAlpha,
} from "@/theme";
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

/** Barra flotante equivalente a `mobile-bottom-nav` de la web. */
export default function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { unidades } = useCarrito();

  const rutas = state.routes.filter((ruta) => ICONOS[ruta.name]);
  const activo = state.routes[state.index]?.name;

  const tabs = rutas.map((ruta) => {
    const seleccionado = activo === ruta.name;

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
        {seleccionado ? <View style={styles.tabFondo} /> : null}

        {(() => {
          const Icono = ICONOS[ruta.name];
          return (
            <Icono
              size={19}
              color={seleccionado ? colors.brand700 : colors.textSoft}
              strokeWidth={seleccionado ? 2.4 : 1.9}
            />
          );
        })()}

        <Text
          style={[styles.tabTexto, seleccionado && styles.tabTextoActivo]}
          numberOfLines={1}
        >
          {ETIQUETAS[ruta.name]}
        </Text>
      </Pressable>
    );
  });

  const conCarrito = [
    tabs[0],
    tabs[1],
    <Pressable
      key="carrito"
      onPress={() => router.push("/carrito")}
      style={styles.fab}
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
    </Pressable>,
    tabs[2],
    tabs[3],
  ];

  return (
    <View
      pointerEvents="box-none"
      style={[styles.zona, { paddingBottom: Math.max(insets.bottom, 8) }]}
    >
      <View style={styles.barra}>
        <View style={styles.halo} />
        <View style={styles.grid}>{conCarrito}</View>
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
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: "transparent",
  },
  barra: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: whiteAlpha(0.8),
    backgroundColor: whiteAlpha(0.96),
    padding: 6,
    ...shadows.floating,
  },
  halo: {
    position: "absolute",
    top: -14,
    alignSelf: "center",
    marginLeft: -46,
    height: 64,
    width: 92,
    borderRadius: radius.pill,
    backgroundColor: violetAlpha(0.16),
  },
  grid: {
    flexDirection: "row",
    alignItems: "center",
    height: 58,
  },
  tab: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  tabFondo: {
    position: "absolute",
    top: 3,
    bottom: 3,
    left: 4,
    right: 4,
    borderRadius: radius.lg,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
  },
  tabTexto: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.label,
    color: colors.textSoft,
  },
  tabTextoActivo: { fontFamily: fonts.bold, color: colors.brand700 },
  fab: {
    height: 52,
    width: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: -24,
    borderWidth: 3.5,
    borderColor: colors.white,
    ...shadows.floating,
  },
  contador: {
    position: "absolute",
    top: -3,
    right: -3,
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

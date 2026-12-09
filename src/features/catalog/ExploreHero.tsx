import { useRouter } from "expo-router";
import { Bell, ChevronDown, MapPin, Menu, Search, X } from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import HeroFondo from "@/components/ui/HeroFondo";
import { entradaBase } from "@/components/ui/entradaBase";
import { colors, fonts, fontSize, radius, shadows, whiteAlpha } from "@/theme";

export type TabExplorar = "producto" | "negocio" | "servicio" | "empleo" | "evento";

const TABS: { tipo: TabExplorar; label: string }[] = [
  { tipo: "producto", label: "Productos" },
  { tipo: "negocio", label: "Negocios" },
  { tipo: "servicio", label: "Servicios" },
  { tipo: "empleo", label: "Empleos" },
  { tipo: "evento", label: "Eventos" },
];

/**
 * Cabecera de Explorar: marca, accesos rápidos (avisos y menú), ubicación de
 * la cuenta, buscador y pestañas con su recuento.
 *
 * El fondo lo pone `HeroFondo` con `fondo1`, el asignado a esta sección.
 */
export default function ExploreHero({
  insetTop,
  query,
  onQuery,
  tab,
  conteos,
  onTab,
  ubicacion,
  onAbrirMenu,
  onUbicacion,
}: {
  insetTop: number;
  query: string;
  onQuery: (valor: string) => void;
  tab: TabExplorar;
  conteos: Record<TabExplorar, number>;
  onTab: (tab: TabExplorar) => void;
  ubicacion: string;
  onAbrirMenu: () => void;
  onUbicacion: () => void;
}) {
  const router = useRouter();

  return (
    <View style={[styles.hero, { paddingTop: insetTop + 14 }]}>
      <HeroFondo foto="fondo1" />

      <View style={styles.marcaFila}>
        <View style={styles.marca}>
          <View style={styles.logo}>
            <Text style={styles.logoTexto}>Q</Text>
          </View>
          <View style={styles.marcaTexto}>
            <Text style={styles.nombreMarca}>QuéTalla</Text>
            <Text style={styles.lema}>DESCUBRE TU CIUDAD</Text>
          </View>
        </View>

        <View style={styles.acciones}>
          <Pressable
            onPress={() => router.push("/notificaciones")}
            style={({ pressed }) => [styles.cristal, pressed && styles.pulsado]}
            accessibilityRole="button"
            accessibilityLabel="Abrir notificaciones"
          >
            <Bell size={18} color={colors.white} strokeWidth={2.2} />
          </Pressable>

          <Pressable
            onPress={onAbrirMenu}
            style={({ pressed }) => [styles.cristal, pressed && styles.pulsado]}
            accessibilityRole="button"
            accessibilityLabel="Abrir menú"
          >
            <Menu size={18} color={colors.white} strokeWidth={2.2} />
          </Pressable>
        </View>
      </View>

      <Pressable
        onPress={onUbicacion}
        style={({ pressed }) => [styles.ubicacion, pressed && styles.pulsado]}
        accessibilityRole="button"
        accessibilityLabel={`Ubicación: ${ubicacion}`}
      >
        <MapPin size={13} color={whiteAlpha(0.9)} />
        <Text style={styles.ubicacionTexto} numberOfLines={1}>
          {ubicacion}
        </Text>
        <ChevronDown size={13} color={whiteAlpha(0.8)} />
      </Pressable>

      <Text style={styles.tituloHero}>Explora tu ciudad.</Text>
      <Text style={styles.subtituloHero}>
        Negocios, productos, servicios, empleos y planes cerca de ti.
      </Text>

      <View style={styles.buscador}>
        <Search size={18} color={colors.textSoft} strokeWidth={2.2} />
        <TextInput
          value={query}
          onChangeText={onQuery}
          placeholder="Buscar negocios, productos…"
          placeholderTextColor={colors.textSoft}
          style={styles.input}
          returnKeyType="search"
        />

        {query ? (
          <Pressable
            onPress={() => onQuery("")}
            hitSlop={8}
            style={styles.limpiar}
            accessibilityRole="button"
            accessibilityLabel="Limpiar búsqueda"
          >
            <X size={14} color={colors.textMuted} strokeWidth={2.4} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabs}
      >
        {TABS.map((t) => {
          const activo = tab === t.tipo;

          return (
            <Pressable
              key={t.tipo}
              onPress={() => onTab(t.tipo)}
              style={[styles.tab, activo && styles.tabActivo]}
              accessibilityRole="button"
              accessibilityState={{ selected: activo }}
            >
              <Text style={[styles.tabTexto, activo && styles.tabTextoActivo]}>
                {t.label}
              </Text>
              <View style={[styles.tabCuenta, activo && styles.tabCuentaActiva]}>
                <Text
                  style={[
                    styles.tabCuentaTexto,
                    activo && styles.tabCuentaTextoActivo,
                  ]}
                >
                  {conteos[t.tipo]}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 44,
    overflow: "hidden",
    backgroundColor: colors.ink,
  },
  marcaFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  marca: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
  marcaTexto: { gap: 2 },
  logo: {
    height: 42,
    width: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 21,
    lineHeight: 25,
    color: colors.brand700,
  },
  nombreMarca: {
    fontFamily: fonts.extrabold,
    fontSize: 19,
    lineHeight: 22,
    letterSpacing: -0.5,
    color: colors.white,
  },
  lema: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.wordmark,
    letterSpacing: 1.8,
    color: whiteAlpha(0.55),
  },
  acciones: { flexDirection: "row", alignItems: "center", gap: 8 },
  cristal: {
    height: 40,
    width: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.16),
    borderWidth: 1,
    borderColor: whiteAlpha(0.2),
  },
  pulsado: { opacity: 0.8 },
  ubicacion: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 18,
    minHeight: 34,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.14),
    borderWidth: 1,
    borderColor: whiteAlpha(0.18),
  },
  ubicacionTexto: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.white,
  },
  tituloHero: {
    marginTop: 18,
    fontFamily: fonts.extrabold,
    fontSize: 27,
    lineHeight: 31,
    letterSpacing: -0.8,
    color: colors.white,
  },
  subtituloHero: {
    marginTop: 7,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: whiteAlpha(0.72),
    maxWidth: 320,
  },
  buscador: {
    marginTop: 16,
    height: 50,
    borderRadius: radius.field,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    ...shadows.card,
  },
  input: {
    ...entradaBase,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  limpiar: {
    height: 26,
    width: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: { gap: 6, marginTop: 16, paddingRight: 10 },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.1),
    borderWidth: 1,
    borderColor: whiteAlpha(0.14),
  },
  tabActivo: { backgroundColor: colors.white, borderColor: colors.white },
  tabTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: whiteAlpha(0.75),
  },
  tabTextoActivo: { fontFamily: fonts.bold, color: colors.ink },
  tabCuenta: {
    minWidth: 17,
    height: 15,
    paddingHorizontal: 3,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: whiteAlpha(0.92),
  },
  tabCuentaActiva: { backgroundColor: colors.ink },
  tabCuentaTexto: {
    fontFamily: fonts.bold,
    fontSize: 8.5,
    color: colors.ink,
  },
  tabCuentaTextoActivo: { color: colors.white },
});

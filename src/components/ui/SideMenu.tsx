import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import {
  Bell,
  ChevronRight,
  CreditCard,
  Heart,
  Home,
  Info,
  LogIn,
  LogOut,
  Package,
  Search,
  ShoppingCart,
  User,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSesion } from "@/features/auth/SessionProvider";
import {
  colors,
  fonts,
  fontSize,
  radius,
  shadows,
  whiteAlpha,
} from "@/theme";

type Opcion = { etiqueta: string; ruta: string; icono: LucideIcon };

const OPCIONES: Opcion[] = [
  { etiqueta: "Inicio", ruta: "/", icono: Home },
  { etiqueta: "Explorar", ruta: "/explorar", icono: Search },
  { etiqueta: "Favoritos", ruta: "/favoritos", icono: Heart },
  { etiqueta: "Notificaciones", ruta: "/notificaciones", icono: Bell },
  { etiqueta: "Mis pedidos", ruta: "/pedidos", icono: Package },
  { etiqueta: "Carrito", ruta: "/carrito", icono: ShoppingCart },
  { etiqueta: "Mi cuenta", ruta: "/cuenta", icono: User },
  { etiqueta: "Planes de suscripción", ruta: "/planes", icono: CreditCard },
  { etiqueta: "Sobre nosotros", ruta: "/sobre-nosotros", icono: Info },
];

/** Cajón lateral que se despliega desde la izquierda con la navegación. */
export default function SideMenu({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { usuario, cerrarSesion } = useSesion();

  const ancho = Math.min(width * 0.84, 340);
  const desliz = useRef(new Animated.Value(-340)).current;

  useEffect(() => {
    if (!visible) return;

    desliz.setValue(-ancho);
    Animated.timing(desliz, {
      toValue: 0,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, ancho, desliz]);

  function cerrarEIr(ruta?: string) {
    Animated.timing(desliz, {
      toValue: -ancho,
      duration: 200,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      onClose();
      if (ruta) router.push(ruta as never);
    });
  }

  async function salir() {
    await cerrarSesion();
    cerrarEIr("/");
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => cerrarEIr()}
    >
      <View style={styles.velo}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => cerrarEIr()}
          accessibilityRole="button"
          accessibilityLabel="Cerrar menú"
        />

        <Animated.View
          style={[
            styles.panel,
            {
              width: ancho,
              paddingBottom: insets.bottom + 12,
              transform: [{ translateX: desliz }],
            },
          ]}
        >
          <LinearGradient
            colors={[colors.ink, colors.brand800, colors.brand600]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.cabecera, { paddingTop: insets.top + 20 }]}
          >
            <View style={styles.marca}>
              <View style={styles.logo}>
                <Text style={styles.logoTexto}>Q</Text>
              </View>

              <View style={styles.marcaTexto}>
                <Text style={styles.nombreMarca}>QuéTalla</Text>
                <Text style={styles.lema}>DESCUBRE TU CIUDAD</Text>
              </View>
            </View>

            <View style={styles.sesion}>
              <View style={styles.avatar}>
                <User size={18} color={colors.brand700} strokeWidth={2.2} />
              </View>

              <View style={styles.sesionTexto}>
                <Text style={styles.sesionNombre} numberOfLines={1}>
                  {usuario?.nombre ?? "Invitado"}
                </Text>
                <Text style={styles.sesionDetalle} numberOfLines={1}>
                  {usuario?.municipio
                    ? `${usuario.municipio.nombre}, ${usuario.municipio.provincia.nombre}`
                    : (usuario?.correo ?? "Inicia sesión para personalizar")}
                </Text>
              </View>
            </View>
          </LinearGradient>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.opciones}
          >
            {OPCIONES.map(({ etiqueta, ruta, icono: Icono }) => {
              const activo =
                ruta === "/" ? pathname === "/" : pathname.startsWith(ruta);

              return (
                <Pressable
                  key={ruta}
                  onPress={() => cerrarEIr(ruta)}
                  style={[styles.opcion, activo && styles.opcionActiva]}
                  accessibilityRole="button"
                  accessibilityLabel={etiqueta}
                >
                  <View
                    style={[styles.opcionIcono, activo && styles.opcionIconoActivo]}
                  >
                    <Icono
                      size={18}
                      color={activo ? colors.brand700 : colors.textMuted}
                      strokeWidth={2.1}
                    />
                  </View>

                  <Text
                    style={[
                      styles.opcionTexto,
                      activo && styles.opcionTextoActivo,
                    ]}
                  >
                    {etiqueta}
                  </Text>

                  <ChevronRight
                    size={16}
                    color={activo ? colors.brand500 : colors.textSoft}
                    strokeWidth={2.2}
                  />
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.pie}>
            {usuario ? (
              <Pressable
                onPress={() => void salir()}
                style={styles.salir}
                accessibilityRole="button"
                accessibilityLabel="Cerrar sesión"
              >
                <LogOut size={17} color={colors.dangerText} strokeWidth={2.2} />
                <Text style={styles.salirTexto}>Cerrar sesión</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => cerrarEIr("/login")}
                style={styles.entrar}
                accessibilityRole="button"
                accessibilityLabel="Iniciar sesión"
              >
                <LogIn size={17} color={colors.white} strokeWidth={2.2} />
                <Text style={styles.entrarTexto}>Iniciar sesión</Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  velo: {
    flex: 1,
    backgroundColor: colors.overlaySoft,
  },
  panel: {
    ...shadows.sheet,
    height: "100%",
    backgroundColor: colors.surface,
    borderTopRightRadius: radius.card,
    borderBottomRightRadius: radius.card,
    overflow: "hidden",
  },
  cabecera: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    gap: 18,
  },
  marca: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    height: 40,
    width: 40,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.brand700,
  },
  marcaTexto: { gap: 2 },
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
    letterSpacing: 1.6,
    color: whiteAlpha(0.55),
  },
  sesion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: whiteAlpha(0.12),
    borderWidth: 1,
    borderColor: whiteAlpha(0.14),
  },
  avatar: {
    height: 34,
    width: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  sesionTexto: { flex: 1, gap: 1 },
  sesionNombre: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.white,
  },
  sesionDetalle: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: whiteAlpha(0.68),
  },
  opciones: { paddingHorizontal: 12, paddingTop: 14, gap: 2 },
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: radius.md,
  },
  opcionActiva: { backgroundColor: colors.brand50 },
  opcionIcono: {
    height: 34,
    width: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  opcionIconoActivo: { backgroundColor: colors.brand100 },
  opcionTexto: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
  },
  opcionTextoActivo: { color: colors.brand700 },
  pie: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  salir: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  salirTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.dangerText,
  },
  entrar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
  },
  entrarTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
  },
});

import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Check,
  ChevronRight,
  Heart,
  ShoppingCart,
  Store,
  User,
} from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, shadows, text } from "@/theme";
import { useCarrito } from "@/store/cart";
import { useFavoritos } from "@/store/favorites";

export default function Cuenta() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { unidades } = useCarrito();
  const { favoritos } = useFavoritos();

  return (
    <View style={styles.pantalla}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contenido,
          { paddingTop: insets.top + 16, paddingBottom: 130 },
        ]}
      >
        <Text style={text.h1}>Mi cuenta</Text>

        <View style={[styles.invitado, shadows.card]}>
          <View style={styles.avatar}>
            <User size={22} color={colors.brand700} strokeWidth={2} />
          </View>

          <View style={styles.invitadoTexto}>
            <Text style={styles.invitadoTitulo}>Estás como invitado</Text>
            <Text style={text.caption}>
              Puedes explorar y guardar favoritos en este dispositivo. Entrar
              con tu cuenta llega en el paso 2 de la migración.
            </Text>
          </View>
        </View>

        <View style={styles.accesos}>
          <Acceso
            icono={<ShoppingCart size={17} color={colors.brand700} />}
            titulo="Tu carrito"
            detalle={
              unidades > 0
                ? `${unidades} ${unidades === 1 ? "artículo" : "artículos"}`
                : "Vacío"
            }
            onPress={() => router.push("/carrito")}
          />

          <Acceso
            icono={<Heart size={17} color={colors.brand700} />}
            titulo="Favoritos"
            detalle={`${favoritos.length} guardados`}
            onPress={() => router.push("/favoritos")}
          />

          <Acceso
            icono={<Store size={17} color={colors.brand700} />}
            titulo="Explorar negocios"
            detalle="Productos, servicios, empleos y eventos"
            onPress={() => router.push("/explorar")}
          />
        </View>

        <View style={styles.carta}>
          <Text style={text.h2}>Cómo va la migración</Text>
          <Text style={[text.caption, styles.cartaTexto]}>
            La app nativa reutiliza la misma API y la misma base de datos que la
            web: nada de lo que ya funciona se ha duplicado ni modificado.
          </Text>

          <View style={styles.pasos}>
            <Paso hecho texto="Base Expo, navegación por pestañas y diseño" />
            <Paso hecho texto="Inicio con negocios reales de la API" />
            <Paso hecho texto="Explorar con buscador y filtros por pestaña" />
            <Paso hecho texto="Ficha de negocio, productos, servicios y reseñas" />
            <Paso hecho texto="Carrito y favoritos guardados en el dispositivo" />
            <Paso texto="Cuenta, sesión y Supabase Auth" />
            <Paso texto="Pedidos, checkout y avisos por correo" />
            <Paso texto="Paneles de empresario, mensajero y administración" />
          </View>
        </View>

        <Text style={[text.caption, styles.pie]}>
          QuéTalla · Directorio de negocios de Cuba
        </Text>
      </ScrollView>
    </View>
  );
}

function Acceso({
  icono,
  titulo,
  detalle,
  onPress,
}: {
  icono: React.ReactNode;
  titulo: string;
  detalle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.acceso,
        shadows.card,
        pressed && styles.pulsado,
      ]}
      accessibilityRole="button"
    >
      <View style={styles.accesoIcono}>{icono}</View>

      <View style={styles.accesoTexto}>
        <Text style={styles.accesoTitulo}>{titulo}</Text>
        <Text style={text.caption} numberOfLines={1}>
          {detalle}
        </Text>
      </View>

      <ChevronRight size={16} color={colors.textSoft} />
    </Pressable>
  );
}

function Paso({ hecho, texto }: { hecho?: boolean; texto: string }) {
  return (
    <View style={styles.paso}>
      <View style={[styles.pasoMarca, hecho && styles.pasoMarcaHecho]}>
        {hecho ? (
          <Check size={11} color={colors.white} strokeWidth={3.4} />
        ) : (
          <View style={styles.pasoPunto} />
        )}
      </View>

      <Text
        style={[text.bodySmall, styles.pasoTexto, !hecho && styles.pasoPendiente]}
      >
        {texto}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { paddingHorizontal: 20, gap: 16 },
  invitado: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: "center",
  },
  avatar: {
    height: 48,
    width: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
    alignItems: "center",
    justifyContent: "center",
  },
  invitadoTexto: { flex: 1, gap: 3 },
  invitadoTitulo: {
    fontFamily: fonts.bold,
    fontSize: 14.5,
    color: colors.text,
  },
  accesos: { gap: 10 },
  acceso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  pulsado: { opacity: 0.94 },
  accesoIcono: {
    height: 36,
    width: 36,
    borderRadius: radius.icon,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  accesoTexto: { flex: 1, gap: 2 },
  accesoTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    color: colors.text,
  },
  carta: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 6,
  },
  cartaTexto: { lineHeight: 17 },
  pasos: { gap: 9, marginTop: 8 },
  paso: { flexDirection: "row", alignItems: "flex-start", gap: 9 },
  pasoMarca: {
    height: 18,
    width: 18,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  pasoMarcaHecho: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  pasoPunto: {
    height: 5,
    width: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  pasoTexto: { flex: 1, color: colors.text },
  pasoPendiente: { color: colors.textMuted },
  pie: { textAlign: "center", marginTop: 4 },
});

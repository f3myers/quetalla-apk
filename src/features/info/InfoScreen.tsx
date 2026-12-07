import { useRouter } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import {
  Compass,
  FileText,
  Home,
  PlusCircle,
  ShieldCheck,
} from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { colors, fonts, radius, shadows, text } from "@/theme";

type Accion = {
  etiqueta: string;
  ruta: string;
  icono: LucideIcon;
  primaria?: boolean;
};

type Props = {
  eyebrow: string;
  titulo: string;
  descripcion: string;
  icono: LucideIcon;
  estadoTitulo: string;
  estadoDescripcion: string;
  acciones: Accion[];
};

export default function InfoScreen({
  eyebrow,
  titulo,
  descripcion,
  icono: Icono,
  estadoTitulo,
  estadoDescripcion,
  acciones,
}: Props) {
  const router = useRouter();

  return (
    <View style={styles.pantalla}>
      <ScreenHeader titulo={titulo} />

      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.tarjeta, shadows.card]}>
          <View style={styles.icono}>
            <Icono size={26} color={colors.brand700} strokeWidth={1.8} />
          </View>

          <Text style={[text.eyebrow, styles.eyebrow]}>{eyebrow}</Text>
          <Text style={styles.titulo}>{titulo}</Text>
          <Text style={styles.descripcion}>{descripcion}</Text>
        </View>

        <View style={[styles.tarjeta, shadows.card]}>
          <Text style={styles.estadoTitulo}>{estadoTitulo}</Text>
          <Text style={text.body}>{estadoDescripcion}</Text>
        </View>

        <View style={styles.acciones}>
          {acciones.map((accion) => {
            const IconoAccion = accion.icono;

            return (
              <Pressable
                key={accion.ruta}
                onPress={() =>
                  accion.ruta === "/"
                    ? router.replace("/")
                    : router.push(accion.ruta as never)
                }
                style={({ pressed }) => [
                  styles.accion,
                  accion.primaria && styles.accionPrimaria,
                  pressed && styles.pulsado,
                ]}
                accessibilityRole="button"
              >
                <IconoAccion
                  size={16}
                  color={
                    accion.primaria ? colors.white : colors.brand700
                  }
                />
                <Text
                  style={[
                    styles.accionTexto,
                    accion.primaria && styles.accionTextoPrimaria,
                  ]}
                >
                  {accion.etiqueta}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[text.caption, styles.pie]}>
          QuéTalla · Directorio de negocios de Cuba
        </Text>
      </ScrollView>
    </View>
  );
}

export function SobreNosotrosScreen() {
  return (
    <InfoScreen
      eyebrow="QUIÉNES SOMOS"
      titulo="Sobre QuéTalla"
      descripcion="QuéTalla es un directorio para descubrir los negocios, productos, empleos y eventos de Cuba."
      icono={Compass}
      estadoTitulo="Seguimos construyendo"
      estadoDescripcion="Estamos reuniendo los negocios de tu ciudad y preparando nuevas formas de descubrirlos. Si tienes un negocio, puedes solicitar el rol de empresario desde tu perfil."
      acciones={[
        {
          ruta: "/explorar",
          etiqueta: "Explorar negocios",
          icono: Compass,
          primaria: true,
        },
        {
          ruta: "/perfil",
          etiqueta: "Solicitar rol de empresario",
          icono: PlusCircle,
        },
      ]}
    />
  );
}

export function LegalScreen() {
  return (
    <InfoScreen
      eyebrow="INFORMACIÓN LEGAL"
      titulo="Términos y privacidad"
      descripcion="Las reglas para publicar y usar los contenidos de QuéTalla, y cómo tratamos los datos de las personas que la usan."
      icono={ShieldCheck}
      estadoTitulo="Documentos en preparación"
      estadoDescripcion="Estamos redactando los términos de uso y la política de privacidad completos. Mientras tanto, tus datos de cuenta se guardan en Supabase y solo se usan para operar la app: perfil, pedidos, favoritos y avisos."
      acciones={[
        {
          ruta: "/sobre-nosotros",
          etiqueta: "Sobre nosotros",
          icono: FileText,
          primaria: true,
        },
        {
          ruta: "/",
          etiqueta: "Volver al inicio",
          icono: Home,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { padding: 16, gap: 12, paddingBottom: 40 },
  tarjeta: {
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 8,
  },
  icono: {
    height: 52,
    width: 52,
    borderRadius: radius.icon,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  eyebrow: { color: colors.brand600 },
  titulo: {
    fontFamily: fonts.extrabold,
    fontSize: 21,
    letterSpacing: -0.4,
    color: colors.text,
  },
  descripcion: {
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textMuted,
  },
  estadoTitulo: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
  },
  acciones: { gap: 9 },
  accion: {
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  accionPrimaria: {
    backgroundColor: colors.brand700,
    borderColor: colors.brand700,
  },
  pulsado: { opacity: 0.9 },
  accionTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand800,
  },
  accionTextoPrimaria: { color: colors.white },
  pie: { textAlign: "center", marginTop: 8, fontSize: 10.5 },
});
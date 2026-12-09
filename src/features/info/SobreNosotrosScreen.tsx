import { useRouter } from "expo-router";
import {
  ArrowRight,
  Bike,
  Building2,
  CalendarDays,
  MapPin,
  Package,
  Store,
  Wrench,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { colors, fonts, gradients, radius, shadows, text } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";

/** Página «Sobre nosotros», abierta desde la barra lateral. */
export default function SobreNosotrosScreen() {
  const router = useRouter();

  return (
    <View style={styles.pantalla}>
      <ScreenHeader titulo="Sobre nosotros" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contenido}
      >
        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.portada}
        >
          <View style={styles.burbuja} />

          <Text style={styles.eyebrow}>QUIÉNES SOMOS</Text>
          <Text style={styles.titulo}>Cuba también se descubre cerca.</Text>
          <Text style={styles.entrada}>
            QuéTalla reúne en un solo lugar los negocios, productos y planes de
            tu ciudad. Menos grupos, menos llamadas, menos «pregúntale a fulano».
          </Text>
        </LinearGradient>

        <Bloque titulo="Para qué existe">
          <Text style={text.body}>
            Muchos negocios cubanos viven del boca a boca. Se conocen en el
            barrio, en un grupo de mensajes o porque alguien los recomienda. El
            problema es que esa información se pierde, y quien busca no siempre
            la encuentra.
          </Text>
          <Text style={text.body}>
            QuéTalla ordena esa información. Muestra qué hay cerca de ti, con
            quién hablar y qué se ofrece, todo en el mismo sitio.
          </Text>
        </Bloque>

        <Bloque titulo="Qué encuentras aquí">
          <Fila icono={Store} texto="Negocios con su ficha, horarios y datos de contacto." />
          <Fila icono={Package} texto="Productos con precio, fotos y existencias." />
          <Fila icono={Wrench} texto="Servicios con precio y duración." />
          <Fila icono={CalendarDays} texto="Eventos y planes de la semana." />
          <Fila icono={MapPin} texto="Empleos publicados por los negocios de tu provincia." />
        </Bloque>

        <Bloque titulo="Cómo funciona">
          <Paso numero="1" titulo="Elige tu municipio">
            Todo se ordena por cercanía. Así ves primero lo que puedes visitar
            hoy.
          </Paso>
          <Paso numero="2" titulo="Explora o busca">
            Entra por categoría o escribe lo que necesitas. También puedes
            cambiar entre productos, negocios, servicios, empleos y eventos.
          </Paso>
          <Paso numero="3" titulo="Guarda y pide">
            Guarda lo que te gusta en favoritos y arma tu carrito con lo que
            quieras encargar.
          </Paso>
          <Paso numero="4" titulo="Sigue tu pedido">
            Desde tu cuenta ves el estado del reparto y los avisos del negocio.
          </Paso>
        </Bloque>

        <Bloque titulo="Si tienes un negocio">
          <Text style={text.body}>
            Crea tu cuenta, entra en tu perfil y solicita el rol de empresario.
            Cuando lo tengas, publicas tu ficha y lo que vendes desde el panel.
          </Text>
          <View style={styles.nota}>
            <Building2 size={16} color={colors.brand700} strokeWidth={2} />
            <Text style={[text.bodySmall, styles.notaTexto]}>
              Los datos que publiques los ves y los cambias tú, desde tu cuenta.
            </Text>
          </View>
          <Boton
            texto="Ir a mi cuenta"
            primaria
            onPress={() => router.push("/cuenta" as never)}
          />

        </Bloque>

        <Bloque titulo="Si quieres repartir">
          <Text style={text.body}>
            Desde tu perfil también puedes solicitar el rol de mensajero. Un
            administrador revisa la solicitud y te asigna un municipio. Después
            ves los pedidos disponibles y los que tienes en curso en tu panel.
          </Text>
          <View style={styles.nota}>
            <Bike size={16} color={colors.brand700} strokeWidth={2} />
            <Text style={[text.bodySmall, styles.notaTexto]}>
              Solo necesitas tu perfil completo: teléfono, municipio y nombre.
            </Text>
          </View>
        </Bloque>

        <Bloque titulo="Seguimos construyendo">
          <Text style={text.body}>
            QuéTalla está en marcha. Cada semana se suman negocios y se afinan
            las herramientas de compra, reparto y publicación. Si algo no
            funciona como esperas, cuéntanoslo y lo revisamos.
          </Text>
        </Bloque>

        <Boton
          texto="Explorar negocios"
          primaria
          onPress={() => router.push("/explorar")}
        />

        <Text style={[text.caption, styles.pie]}>
          QuéTalla · Directorio de negocios de Cuba
        </Text>
      </ScrollView>
    </View>
  );
}

function Bloque({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.bloque, shadows.card]}>
      <Text style={styles.bloqueTitulo}>{titulo}</Text>
      {children}
    </View>
  );
}

function Fila({
  icono: Icono,
  texto,
}: {
  icono: LucideIcon;
  texto: string;
}) {
  return (
    <View style={styles.fila}>
      <View style={styles.filaIcono}>
        <Icono size={15} color={colors.brand700} strokeWidth={2.1} />
      </View>
      <Text style={[text.bodySmall, styles.filaTexto]}>{texto}</Text>
    </View>
  );
}

function Paso({
  numero,
  titulo,
  children,
}: {
  numero: string;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.paso}>
      <View style={styles.pasoNumero}>
        <Text style={styles.pasoNumeroTexto}>{numero}</Text>
      </View>
      <View style={styles.pasoTexto}>
        <Text style={styles.pasoTitulo}>{titulo}</Text>
        <Text style={text.bodySmall}>{children}</Text>
      </View>
    </View>
  );
}

function Boton({
  texto,
  primaria,
  onPress,
}: {
  texto: string;
  primaria?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        primaria && styles.botonPrimaria,
        pressed && styles.pulsado,
      ]}
      accessibilityRole="button"
    >
      <Text style={[styles.botonTexto, primaria && styles.botonTextoPrimaria]}>
        {texto}
      </Text>
      <ArrowRight
        size={15}
        color={primaria ? colors.white : colors.brand800}
        strokeWidth={2.2}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { padding: 16, gap: 12, paddingBottom: 40 },
  portada: {
    borderRadius: radius.xl,
    padding: 18,
    overflow: "hidden",
    gap: 8,
  },
  burbuja: {
    position: "absolute",
    right: -50,
    top: -60,
    height: 170,
    width: 170,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    color: "rgba(255,255,255,0.6)",
  },
  titulo: {
    fontFamily: fonts.extrabold,
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.6,
    color: colors.white,
    maxWidth: 280,
  },
  entrada: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(255,255,255,0.76)",
  },
  bloque: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 10,
  },
  bloqueTitulo: {
    fontFamily: fonts.extrabold,
    fontSize: 16,
    letterSpacing: -0.3,
    color: colors.text,
  },
  fila: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  filaIcono: {
    height: 28,
    width: 28,
    borderRadius: radius.xs,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  filaTexto: { flex: 1 },
  paso: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  pasoNumero: {
    height: 24,
    width: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.brand100,
    alignItems: "center",
    justifyContent: "center",
  },
  pasoNumeroTexto: {
    fontFamily: fonts.extrabold,
    fontSize: 11.5,
    color: colors.brand700,
  },
  pasoTexto: { flex: 1, gap: 2 },
  pasoTitulo: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.text,
  },
  nota: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
  },
  notaTexto: { flex: 1 },
  boton: {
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
  botonPrimaria: {
    backgroundColor: colors.brand700,
    borderColor: colors.brand700,
  },
  botonTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand800,
  },
  botonTextoPrimaria: { color: colors.white },
  pulsado: { opacity: 0.9 },
  pie: { textAlign: "center", marginTop: 6, fontSize: 10.5 },
});

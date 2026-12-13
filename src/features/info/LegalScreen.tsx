import { FileText, LockKeyhole, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { colors, fonts, radius, shadows, text } from "@/theme";

type Pestana = "terminos" | "privacidad";

type Bloque = {
  titulo: string;
  parrafos?: string[];
  vinetas?: string[];
};

/**
 * Textos legales vigentes. Si cambias una cláusula importante, actualiza
 * también la fecha que se muestra en la cabecera.
 */
const TERMINOS: Bloque[] = [
  {
    titulo: "Qué es QuéTalla",
    parrafos: [
      "QuéTalla es un directorio y una plataforma de pedidos para negocios de Cuba. Muestra fichas de negocios, productos, eventos y empleos. También permite hacer pedidos y solicitar ser empresario o mensajero.",
      "QuéTalla no es el vendedor de los productos. El contrato de compraventa es entre el cliente y el negocio. El reparto lo hace un mensajero independiente.",
    ],
  },
  {
    titulo: "Tu cuenta",
    parrafos: [
      "Para usar la app debes crear una cuenta con un correo válido. Debes tener 18 años o más, o usar la app con permiso de tu tutor legal.",
      "Da datos verdaderos y mantén tu contraseña segura. No compartas tu cuenta. Avísanos si alguien entra sin permiso.",
      "Podemos pedirte que confirmes tu correo o tu identidad cuando sea necesario para proteger la cuenta o validar un rol.",
    ],
  },
  {
    titulo: "Pedidos y pagos",
    parrafos: [
      "El negocio fija los precios, la disponibilidad y los métodos de pago. Revisa la ficha del negocio y del producto antes de pedir.",
      "QuéTalla no procesa el pago de los pedidos ni guarda datos de tarjetas. Pagas directamente al negocio o al mensajero, según el método acordado.",
      "El costo de entrega y el impuesto se muestran antes de confirmar. Si el pedido no se puede cumplir, se cancela y se avisa al cliente.",
    ],
    vinetas: [
      "Un pedido puede cancelarse por falta de repartidor, falta de stock, datos de entrega incorrectos o un error evidente en el precio.",
      "El cliente debe dar una dirección y un teléfono correctos, y estar disponible para recibir el pedido.",
    ],
  },
  {
    titulo: "Negocios",
    parrafos: [
      "El negocio es responsable de su ficha, productos, fotos, precios, stock, licencias, impuestos y atención al cliente.",
      "Al publicar contenido das permiso a QuéTalla para mostrarlo en la app y en sus canales de difusión. El contenido sigue siendo tuyo.",
      "La verificación indica que revisamos datos básicos del negocio. No es una garantía de calidad ni de cumplimiento.",
    ],
  },
  {
    titulo: "Planes de negocio",
    parrafos: [
      "Los planes de pago se contratan por WhatsApp y se activan cuando el administrador confirma el pago. El cobro no es automático y la renovación tampoco.",
      "El plan dura el periodo contratado. Los precios pueden cambiar; el cambio se avisa antes de una nueva contratación.",
    ],
  },
  {
    titulo: "Mensajeros",
    parrafos: [
      "El mensajero es independiente. Debe tratar bien los productos, cumplir el horario acordado y cuidar los datos del cliente.",
      "El mensajero solo debe usar los datos de entrega para completar el pedido. No puede guardarlos ni usarlos para otros fines.",
    ],
  },
  {
    titulo: "Reseñas y contenido",
    parrafos: [
      "Las reseñas deben ser honestas y basadas en una experiencia real. No se permite insultar, discriminar, publicar datos personales ni hacer reseñas falsas.",
      "Podemos ocultar o eliminar contenido que incumpla estas reglas o que afecte a otra persona.",
    ],
  },
  {
    titulo: "Uso prohibido",
    vinetas: [
      "Vender o promocionar productos o servicios ilegales.",
      "Suplantar a otra persona o negocio.",
      "Enviar spam, virus o intentar acceder a cuentas ajenas.",
      "Copiar la app, extraer datos de forma masiva o interferir con el servicio.",
      "Publicar contenido sexual, violento, discriminatorio o que vulnere derechos de terceros.",
    ],
  },
  {
    titulo: "Propiedad intelectual",
    parrafos: [
      "La marca, el diseño, el código y los textos de QuéTalla son nuestros o de nuestros licenciantes. No puedes copiarlos ni reutilizarlos sin permiso.",
      "Puedes usar la app solo para su fin normal y dentro de estas reglas.",
    ],
  },
  {
    titulo: "Suspensión y cierre",
    parrafos: [
      "Podemos suspender o cerrar una cuenta si incumple estos términos, si hay riesgo para otros usuarios o si la ley lo exige.",
      "Puedes dejar de usar la app cuando quieras. Para borrar tu cuenta, entra en Mi cuenta y pulsa Eliminar mi cuenta. Si no puedes entrar, usa los canales de contacto de quetalla.cu.",
    ],
  },
  {
    titulo: "Responsabilidad",
    parrafos: [
      "Trabajamos para que la app funcione bien, pero puede tener errores o interrupciones.",
      "No respondemos por actos u omisiones de negocios, mensajeros o usuarios. Respondemos por nuestros propios servicios en la medida que permita la ley.",
      "Nada en estos términos limita derechos que la ley no permite limitar.",
    ],
  },
  {
    titulo: "Cambios y ley aplicable",
    parrafos: [
      "Podemos cambiar estos términos. Si el cambio es importante, lo avisaremos en la app antes de que entre en vigor.",
      "Estos términos se rigen por las leyes de Cuba. Los conflictos se resolverán en los tribunales competentes de Cuba.",
    ],
  },
];

const PRIVACIDAD: Bloque[] = [
  {
    titulo: "Responsable del tratamiento",
    parrafos: [
      "QuéTalla es responsable de los datos personales que recoge en la app y en quetalla.cu.",
    ],
  },
  {
    titulo: "Datos que recogemos",
    vinetas: [
      "Cuenta: nombre, correo, contraseña, foto, teléfono, municipio y provincia. Supabase guarda la contraseña protegida; nosotros no la vemos.",
      "Perfil y roles: datos de negocio, mensajería, verificación e identidad cuando corresponda.",
      "Pedidos: productos, importe, dirección o punto de entrega, nombre, teléfono y correo de contacto, estado e historial.",
      "Contenido: favoritos, reseñas, fotos y datos que publicas en tu ficha o en tus publicaciones.",
      "Avisos: token del dispositivo, sistema operativo y permiso de notificaciones.",
      "Uso y seguridad: datos técnicos, como la dirección IP y la fecha de acceso, para proteger el servicio.",
    ],
    parrafos: [
      "No pedimos datos sensibles. No incluyas datos de salud, religión o política en reseñas, pedidos ni mensajes.",
    ],
  },
  {
    titulo: "Para qué usamos los datos",
    vinetas: [
      "Crear y proteger tu cuenta.",
      "Gestionar pedidos, entregas y avisos.",
      "Conectar al cliente con el negocio y el mensajero.",
      "Enviar correos y notificaciones del servicio.",
      "Atender consultas, reclamos y moderar contenido.",
      "Revisar el funcionamiento y prevenir fraudes.",
      "Cumplir obligaciones legales.",
    ],
  },
  {
    titulo: "Base legal",
    parrafos: [
      "Usamos tus datos porque son necesarios para el servicio que pides, porque diste tu consentimiento (por ejemplo, para notificaciones push) o porque tenemos un interés legítimo en proteger la app.",
      "Puedes retirar tu consentimiento cuando quieras, sin que afecte a los datos que ya usamos para un pedido en curso.",
    ],
  },
  {
    titulo: "Quién puede verlos",
    vinetas: [
      "Negocios y mensajeros implicados: solo los datos necesarios para preparar y entregar el pedido.",
      "Proveedores: Supabase (cuenta, base de datos y archivos), Expo (notificaciones push), Resend (correos) y el proveedor de alojamiento del servidor. Trabajan por nuestra cuenta.",
      "Autoridades: cuando la ley lo exija.",
      "Público: la ficha del negocio y las reseñas son visibles. No publiques datos que quieras mantener privados.",
    ],
    parrafos: ["No vendemos tus datos personales."],
  },
  {
    titulo: "Dónde se guardan",
    parrafos: [
      "Los proveedores pueden alojar datos fuera de Cuba. Al usar la app aceptas esta transferencia, necesaria para prestar el servicio.",
      "Tomamos medidas para que los datos viajen y se guarden de forma protegida.",
    ],
  },
  {
    titulo: "Cookies y almacenamiento local",
    parrafos: [
      "En la web guardamos la sesión en el almacenamiento local del navegador para que no tengas que entrar en cada visita.",
      "No usamos cookies publicitarias ni rastreadores de terceros.",
    ],
  },
  {
    titulo: "Cuánto tiempo los guardamos",
    parrafos: [
      "Conservamos los datos mientras tu cuenta esté activa. Al eliminarla, borramos tu perfil y tus datos personales. Los pedidos cerrados se conservan sin tu nombre, correo, teléfono ni dirección, porque hacen falta para reclamos y obligaciones contables.",
    ],
  },
  {
    titulo: "Tus derechos",
    parrafos: [
      "Puedes pedir acceso, corrección, eliminación, oposición o portabilidad de tus datos. También puedes retirar tu consentimiento.",
      "Para eliminar la cuenta, entra en Mi cuenta y pulsa Eliminar mi cuenta. Si no puedes entrar, escríbenos desde el correo de tu cuenta a través de los canales de contacto de quetalla.cu. Responderemos en un plazo máximo de 30 días.",
      "Si no quieres recibir notificaciones push, desactívalas en los ajustes del teléfono. Si no quieres correos del servicio, pide la baja.",
    ],
  },
  {
    titulo: "Seguridad",
    parrafos: [
      "Usamos conexiones cifradas, control de acceso y contraseñas protegidas. Ningún sistema es 100 % seguro.",
      "Avísanos si ves algo raro en tu cuenta o en la app.",
    ],
  },
  {
    titulo: "Menores",
    parrafos: [
      "La app no está dirigida a menores de 18 años. Si eres menor, úsala solo con permiso de tu tutor legal.",
    ],
  },
  {
    titulo: "Cambios en esta política",
    parrafos: [
      "Podemos actualizar esta política. Avisaremos en la app si el cambio es importante. La fecha de la cabecera muestra la última versión.",
    ],
  },
  {
    titulo: "Contacto",
    parrafos: [
      "Para dudas sobre privacidad o para ejercer tus derechos, usa los canales de contacto de quetalla.cu.",
    ],
  },
];

export default function LegalScreen() {
  const [pestana, setPestana] = useState<Pestana>("terminos");
  const bloques = pestana === "terminos" ? TERMINOS : PRIVACIDAD;

  return (
    <View style={styles.pantalla}>
      <ScreenHeader titulo="Términos y privacidad" />

      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.hero, shadows.card]}>
          <View style={styles.heroIcono}>
            <ShieldCheck size={26} color={colors.brand700} strokeWidth={1.8} />
          </View>

          <Text style={[text.eyebrow, styles.eyebrow]}>
            INFORMACIÓN LEGAL
          </Text>
          <Text style={styles.heroTitulo}>Términos y privacidad</Text>
          <Text style={styles.heroTexto}>
            Las reglas para usar QuéTalla y la forma en que cuidamos tus datos.
          </Text>
          <Text style={styles.fecha}>
            Última actualización: 13 de diciembre de 2026
          </Text>
        </View>

        <View style={styles.pestanas}>
          <Pressable
            onPress={() => setPestana("terminos")}
            style={[
              styles.pestana,
              pestana === "terminos" && styles.pestanaActiva,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: pestana === "terminos" }}
          >
            <FileText
              size={15}
              color={
                pestana === "terminos" ? colors.white : colors.brand700
              }
            />
            <Text
              style={[
                styles.pestanaTexto,
                pestana === "terminos" && styles.pestanaTextoActivo,
              ]}
            >
              Términos
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPestana("privacidad")}
            style={[
              styles.pestana,
              pestana === "privacidad" && styles.pestanaActiva,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: pestana === "privacidad" }}
          >
            <LockKeyhole
              size={15}
              color={
                pestana === "privacidad" ? colors.white : colors.brand700
              }
            />
            <Text
              style={[
                styles.pestanaTexto,
                pestana === "privacidad" && styles.pestanaTextoActivo,
              ]}
            >
              Privacidad
            </Text>
          </Pressable>
        </View>

        <View style={[styles.tarjeta, shadows.card]}>
          <Text style={styles.tituloDocumento}>
            {pestana === "terminos"
              ? "Términos de uso"
              : "Política de privacidad"}
          </Text>

          {bloques.map((bloque, indice) => (
            <View
              key={bloque.titulo}
              style={[
                styles.bloque,
                indice > 0 && styles.bloqueSeparado,
              ]}
            >
              <Text style={styles.tituloBloque}>{bloque.titulo}</Text>

              {bloque.parrafos?.map((parrafo) => (
                <Text key={parrafo} style={styles.parrafo}>
                  {parrafo}
                </Text>
              ))}

              {bloque.vinetas?.map((vineta) => (
                <View key={vineta} style={styles.vinetaFila}>
                  <View style={styles.punto} />
                  <Text style={styles.vineta}>{vineta}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        <Text style={[text.caption, styles.pie]}>
          Si algo no está claro, escríbenos antes de usar el servicio.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { padding: 16, gap: 12, paddingBottom: 40 },
  hero: {
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 7,
  },
  heroIcono: {
    height: 52,
    width: 52,
    borderRadius: radius.icon,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  eyebrow: { color: colors.brand600 },
  heroTitulo: {
    fontFamily: fonts.extrabold,
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: -0.4,
    color: colors.text,
  },
  heroTexto: {
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textMuted,
  },
  fecha: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textSoft,
    marginTop: 2,
  },
  pestanas: {
    flexDirection: "row",
    gap: 8,
    padding: 4,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  pestana: {
    flex: 1,
    height: 40,
    borderRadius: radius.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  pestanaActiva: { backgroundColor: colors.brand700 },
  pestanaTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.brand800,
  },
  pestanaTextoActivo: { color: colors.white },
  tarjeta: {
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  tituloDocumento: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.3,
    color: colors.text,
    marginBottom: 4,
  },
  bloque: { gap: 7 },
  bloqueSeparado: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  tituloBloque: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.text,
  },
  parrafo: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
  },
  vinetaFila: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  punto: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.brand500,
    marginTop: 8,
  },
  vineta: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
  },
  pie: { textAlign: "center", marginTop: 4 },
});

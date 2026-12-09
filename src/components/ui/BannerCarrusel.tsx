import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowRight, Share2, Sparkles, Users } from "lucide-react-native";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import { colors, fonts, gradients, radius, shadows, whiteAlpha } from "@/theme";

const INVITACION =
  "Descubre los negocios, productos y planes de tu ciudad en QuéTalla.";

const ENLACE = "https://quetalla.cu/registro?invita=amigo";

/**
 * Carrusel de banners del Inicio.
 * Une la promoción de «Sobre nosotros» y la invitación a amigos en un solo
 * componente: dos láminas que se pasan con el dedo y puntos para saltar.
 */
export default function BannerCarrusel() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [indice, setIndice] = useState(0);
  // El ancho real del carrusel se mide con onLayout; no siempre coincide con
  // el de la ventana (barras, escritorio o contenedores con márgenes).
  const [ancho, setAncho] = useState(width);

  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const indiceRef = useRef(0);

  // Al cambiar el ancho, vuelve a alinear la lámina activa.
  useEffect(() => {
    if (ancho > 0) {
      scroll.current?.scrollTo({
        x: indiceRef.current * ancho,
        animated: false,
      });
    }
  }, [ancho]);

  function irA(indiceDestino: number) {
    if (ancho <= 0) return;
    indiceRef.current = indiceDestino;
    setIndice(indiceDestino);
    // En web el ajuste suave lo hace el navegador con scroll-snap; aquí se
    // salta directo para que el punto siempre responda.
    scroll.current?.scrollTo({
      x: ancho * indiceDestino,
      animated: Platform.OS !== "web",
    });
  }

  // Mantiene el punto activo sincronizado mientras se arrastra la lámina.
  function actualizarIndice(x: number) {
    if (ancho <= 0) return;
    const pagina = Math.max(0, Math.min(1, Math.round(x / ancho)));

    if (pagina !== indiceRef.current) {
      indiceRef.current = pagina;
      setIndice(pagina);
    }
  }

  async function compartir() {
    try {
      await Share.share({
        title: "QuéTalla",
        message: `${INVITACION} ${ENLACE}`,
      });
    } catch {
      // Si se cancela el diálogo nativo no hacemos nada más.
    }
  }

  return (
    <View
      style={styles.seccion}
      onLayout={(evento) => {
        const medido = evento.nativeEvent.layout.width;
        if (medido > 0 && Math.abs(medido - ancho) > 1) setAncho(medido);
      }}
    >
      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        decelerationRate="fast"
        snapToInterval={ancho}
        snapToAlignment="start"
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        onScroll={(evento) =>
          actualizarIndice(evento.nativeEvent.contentOffset.x)
        }
        // En web, el navegador hace el ajuste suave entre láminas.
        style={estiloScrollWeb}
      >
        {/* Lámina 1: promoción de «Sobre nosotros». */}
        <Pressable
          onPress={() => router.push("/sobre-nosotros" as never)}
          style={({ pressed }) => [
            styles.lamina,
            { width: ancho },
            estiloLaminaWeb,
            pressed && styles.pulsado,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Conoce QuéTalla"
        >
          <LinearGradient
            colors={gradients.promo}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.panel, shadows.card]}
          >
            <View style={styles.burbuja} />
            <View style={styles.burbujaPequeña} />

            <View style={styles.insignia}>
              <Sparkles size={11} color={colors.white} strokeWidth={2.4} />
              <Text style={styles.insigniaTexto}>Nuevo en QuéTalla</Text>
            </View>

            <Text style={styles.titulo}>Conoce quién está detrás.</Text>

            <Text style={styles.texto}>
              Te contamos para qué nació QuéTalla, qué puedes encontrar cerca
              de ti y cómo sumar tu negocio o tu bicicleta.
            </Text>

            <View style={styles.boton}>
              <Text style={styles.botonTexto}>Ver la historia</Text>
              <ArrowRight size={14} color={colors.brand800} strokeWidth={2.6} />
            </View>
          </LinearGradient>
        </Pressable>

        {/* Lámina 2: invita a tus amigos. */}
        <View style={[styles.lamina, { width: ancho }, estiloLaminaWeb]}>
          <LinearGradient
            colors={gradients.promo}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.panel, shadows.card]}
          >
            <View style={styles.burbuja} />
            <View style={styles.burbujaPequeña} />

            <View style={styles.insignia}>
              <Users size={11} color={colors.white} strokeWidth={2.4} />
              <Text style={styles.insigniaTexto}>Invita a tus amigos</Text>
            </View>

            <Text style={styles.titulo}>
              Tu ciudad se descubre mejor entre varios.
            </Text>

            <Text style={styles.texto}>
              Comparte QuéTalla y ayuda a que más gente encuentre los negocios
              de su barrio.
            </Text>

            <Pressable
              onPress={() => void compartir()}
              style={styles.boton}
              accessibilityRole="button"
              accessibilityLabel="Compartir QuéTalla"
            >
              <Share2 size={14} color={colors.brand800} strokeWidth={2.4} />
              <Text style={styles.botonTexto}>Compartir</Text>
            </Pressable>
          </LinearGradient>
        </View>
      </ScrollView>

      <View style={styles.puntos}>
        {[0, 1].map((punto) => (
          <Pressable
            key={punto}
            onPress={() => irA(punto)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              punto === 0 ? "Ver promoción" : "Ver invitación"
            }
          >
            <View style={[styles.punto, indice === punto && styles.puntoActivo]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: { gap: 10 },
  lamina: { paddingHorizontal: 20 },
  pulsado: { opacity: 0.95 },
  panel: {
    borderRadius: radius.xl,
    padding: 18,
    overflow: "hidden",
    gap: 8,
  },
  burbuja: {
    position: "absolute",
    top: -60,
    right: -50,
    height: 170,
    width: 170,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.09),
  },
  burbujaPequeña: {
    position: "absolute",
    bottom: -40,
    left: -30,
    height: 110,
    width: 110,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.07),
  },
  insignia: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: whiteAlpha(0.16),
  },
  insigniaTexto: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: whiteAlpha(0.9),
  },
  titulo: {
    marginTop: 3,
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.5,
    color: colors.white,
    maxWidth: 280,
  },
  texto: {
    fontFamily: fonts.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: whiteAlpha(0.82),
    maxWidth: 300,
  },
  boton: {
    alignSelf: "flex-start",
    marginTop: 6,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  botonTexto: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.brand800,
  },
  puntos: { flexDirection: "row", justifyContent: "center", gap: 6 },
  punto: {
    height: 7,
    width: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.textSoft,
  },
  puntoActivo: {
    width: 20,
    backgroundColor: colors.brand600,
  },
});

// Ajuste del navegador: cada lámina se detiene sola al soltar.
const estiloScrollWeb =
  Platform.OS === "web"
    ? ({ scrollSnapType: "x mandatory" } as unknown as ViewStyle)
    : undefined;
const estiloLaminaWeb =
  Platform.OS === "web"
    ? ({ scrollSnapAlign: "start" } as unknown as ViewStyle)
    : undefined;

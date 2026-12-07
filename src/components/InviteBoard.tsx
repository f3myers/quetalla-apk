import { LinearGradient } from "expo-linear-gradient";
import { Share2, Users } from "lucide-react-native";
import {
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, fonts, radius } from "@/theme";

const INVITACION =
  "Descubre los negocios, productos y planes de tu ciudad en QuéTalla.";

const ENLACE = "https://quetalla.cu/registro?invita=amigo";

/** Equivalente a `invite-board` de la web, con la hoja nativa de compartir. */
export default function InviteBoard() {
  const compartir = async () => {
    try {
      await Share.share({
        title: "QuéTalla",
        message: `${INVITACION} ${ENLACE}`,
      });
    } catch {
      // Si se cancela el diálogo nativo no hacemos nada más.
    }
  };

  return (
    <View style={styles.seccion}>
      <LinearGradient
        colors={["#2a1560", "#3f238f", "#6d28d9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.panel}
      >
        <View style={styles.burbuja} />

        <View style={styles.insignia}>
          <Users size={11} color="rgba(255,255,255,0.8)" strokeWidth={2.4} />
          <Text style={styles.insigniaTexto}>Invita a tus amigos</Text>
        </View>

        <Text style={styles.titulo}>
          Tu ciudad se descubre mejor entre varios.
        </Text>

        <Text style={styles.texto}>
          Comparte QuéTalla y ayuda a que más gente encuentre los negocios de su
          barrio.
        </Text>

        <Pressable
          onPress={() => void compartir()}
          style={styles.boton}
          accessibilityRole="button"
          accessibilityLabel="Compartir QuéTalla"
        >
          <Share2 size={14} color={colors.ink} strokeWidth={2.4} />
          <Text style={styles.botonTexto}>Compartir</Text>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: { paddingHorizontal: 20 },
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
    borderRadius: 85,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  insignia: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  insigniaTexto: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.72)",
  },
  titulo: {
    marginTop: 3,
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.5,
    color: "#fff",
    maxWidth: 280,
  },
  texto: {
    fontFamily: fonts.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: "rgba(255,255,255,0.62)",
    maxWidth: 300,
  },
  boton: {
    alignSelf: "flex-start",
    marginTop: 6,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  botonTexto: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.ink },
});

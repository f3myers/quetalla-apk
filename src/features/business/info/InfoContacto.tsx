import {
  AtSign,
  Globe,
  Mail,
  Phone,
  Send,
  ThumbsUp,
} from "lucide-react-native";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { TarjetaInfo } from "@/features/business/info/TarjetaInfo";
import type { Negocio } from "@/types/business";
import { colors, fonts, radius } from "@/theme";

/**
 * Bloque de contacto: sitio web, correo y redes sociales.
 * Cada opción abre el enlace correspondiente.
 */
export function InfoContacto({ negocio }: { negocio: Negocio }) {
  const redes = [
    negocio.instagram
      ? {
          icono: AtSign,
          etiqueta: "Instagram",
          url: `https://instagram.com/${negocio.instagram}`,
        }
      : null,
    negocio.facebook
      ? {
          icono: ThumbsUp,
          etiqueta: "Facebook",
          url: `https://facebook.com/${negocio.facebook}`,
        }
      : null,
    negocio.telegram
      ? {
          icono: Send,
          etiqueta: "Telegram",
          url: `https://t.me/${negocio.telegram}`,
        }
      : null,
  ].filter((red): red is NonNullable<typeof red> => red !== null);

  const hayContacto =
    Boolean(negocio.sitioWeb) || Boolean(negocio.correo) || redes.length > 0;

  if (!hayContacto) return null;

  return (
    <TarjetaInfo titulo="Contacto" icono={Phone}>
      <View style={styles.chips}>
        {negocio.sitioWeb ? (
          <Pressable
            onPress={() => Linking.openURL(negocio.sitioWeb as string)}
            style={styles.chip}
            accessibilityRole="link"
          >
            <Globe size={11} color={colors.brand700} />
            <Text style={styles.chipTexto}>Sitio web</Text>
          </Pressable>
        ) : null}

        {negocio.correo ? (
          <Pressable
            onPress={() => Linking.openURL(`mailto:${negocio.correo}`)}
            style={styles.chip}
            accessibilityRole="link"
          >
            <Mail size={11} color={colors.brand700} />
            <Text style={styles.chipTexto}>Correo</Text>
          </Pressable>
        ) : null}

        {redes.map(({ icono: Icono, etiqueta, url }) => (
          <Pressable
            key={etiqueta}
            onPress={() => Linking.openURL(url)}
            style={styles.chip}
            accessibilityRole="link"
          >
            <Icono size={11} color={colors.brand700} />
            <Text style={styles.chipTexto}>{etiqueta}</Text>
          </Pressable>
        ))}
      </View>
    </TarjetaInfo>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  chipTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
});

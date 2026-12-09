import { MapPin } from "lucide-react-native";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { TarjetaInfo } from "@/features/business/info/TarjetaInfo";
import { colors, fonts, fontSize, radius, text } from "@/theme";
import type { Negocio } from "@/types/business";

/**
 * Bloque de ubicación con enlace a Google Maps.
 * La dirección completa se arma con municipio y provincia.
 */
export function InfoUbicacion({ negocio }: { negocio: Negocio }) {
  const direccionCompleta = `${negocio.direccion}, ${negocio.municipio.nombre}, ${negocio.municipio.provincia.nombre}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    direccionCompleta,
  )}`;

  return (
    <TarjetaInfo titulo="Ubicación" icono={MapPin}>
      <Text style={styles.direccion}>{negocio.direccion}</Text>
      <Text style={text.caption}>
        {negocio.municipio.nombre}, {negocio.municipio.provincia.nombre}
      </Text>

      <Pressable
        onPress={() => Linking.openURL(mapsUrl)}
        style={styles.boton}
        accessibilityRole="link"
        accessibilityLabel={`Ver ${negocio.nombre} en Google Maps`}
      >
        <MapPin size={12} color={colors.brand700} />
        <Text style={styles.botonTexto}>Ver en Google Maps</Text>
      </Pressable>
    </TarjetaInfo>
  );
}

const styles = StyleSheet.create({
  direccion: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.bodySmall,
    color: colors.text,
  },
  boton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  botonTexto: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.brand700,
  },
});

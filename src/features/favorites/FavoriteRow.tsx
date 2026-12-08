import { Image } from "expo-image";
import { Heart } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, shadows, text } from "@/theme";
import type { Favorito } from "./FavoritesProvider";

/**
 * Fila de un guardado: imagen (o corazón de relleno), nombre, detalle y botón
 * para quitarlo. Toda la fila navega; el botón corta la propagación.
 */
export default function FavoriteRow({
  favorito,
  onAbrir,
  onQuitar,
}: {
  favorito: Favorito;
  onAbrir: () => void;
  onQuitar: () => void;
}) {
  return (
    <Pressable
      onPress={onAbrir}
      style={({ pressed }) => [styles.fila, shadows.card, pressed && styles.pulsado]}
      accessibilityLabel={favorito.nombre}
    >
      {favorito.imagen ? (
        <Image source={{ uri: favorito.imagen }} style={styles.imagen} contentFit="cover" />
      ) : (
        <View style={[styles.imagen, styles.imagenVacia]}>
          <Heart size={18} color={colors.brand300} />
        </View>
      )}

      <View style={styles.textos}>
        <Text style={[text.h3, styles.nombre]} numberOfLines={2}>
          {favorito.nombre}
        </Text>
        {favorito.detalle ? (
          <Text style={text.caption} numberOfLines={1}>
            {favorito.detalle}
          </Text>
        ) : null}
      </View>

      <Pressable
        onPress={(evento) => {
          evento.stopPropagation();
          onQuitar();
        }}
        hitSlop={8}
        style={styles.quitar}
        accessibilityRole="button"
        accessibilityLabel={`Quitar ${favorito.nombre} de favoritos`}
      >
        <Heart size={15} color={colors.danger} fill={colors.danger} strokeWidth={2} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  pulsado: { opacity: 0.94 },
  imagen: {
    height: 58,
    width: 58,
    borderRadius: radius.md,
    backgroundColor: colors.line,
  },
  imagenVacia: { alignItems: "center", justifyContent: "center" },
  textos: { flex: 1, gap: 2 },
  nombre: { fontSize: 14.5 },
  quitar: {
    height: 34,
    width: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
});

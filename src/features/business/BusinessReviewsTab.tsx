import { Star } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Stars from "@/components/ui/Stars";
import type { ResenaPublica, ResumenResenas } from "@/types/review";
import { colors, fonts, radius, text } from "@/theme";
import { Seccion } from "./SectionCard";

/** Pestaña Reseñas: resumen, botón para opinar y últimas reseñas. */
export default function BusinessReviewsTab({
  resumen,
  resenas,
  onEscribir,
}: {
  resumen: ResumenResenas;
  resenas: ResenaPublica[];
  onEscribir: () => void;
}) {
  return (
    <Seccion
      titulo="Reseñas"
      subtitulo={
        resumen.total > 0
          ? `${resumen.promedio.toFixed(1)} de 5 · ${resumen.total} ${
              resumen.total === 1 ? "reseña" : "reseñas"
            }`
          : "Sé la primera persona en opinar"
      }
    >
      <Pressable
        onPress={onEscribir}
        style={styles.boton}
        accessibilityRole="button"
      >
        <Star size={14} color={colors.warning} fill={colors.warning} />
        <Text style={styles.botonTexto}>Escribir mi reseña</Text>
      </Pressable>

      {resenas.length === 0 ? (
        <Text style={[text.caption, styles.vacia]}>
          Este negocio todavía no tiene reseñas. Tu opinión ayuda a toda la
          comunidad.
        </Text>
      ) : null}

      {resenas.slice(0, 8).map((resena, indice) => (
        <View
          key={resena.id}
          style={[
            styles.resena,
            indice === Math.min(resenas.length, 8) - 1 && styles.sinBorde,
          ]}
        >
          <View style={styles.cabecera}>
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>
                {resena.autor.nombre.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.autorTexto}>
              <Text style={styles.autor} numberOfLines={1}>
                {resena.autor.nombre}
              </Text>
              <Stars valor={resena.valoracion} size={10} />
            </View>
            <Text style={text.caption}>{resena.fecha}</Text>
          </View>

          {resena.comentario ? (
            <Text style={[text.bodySmall, styles.comentario]}>
              {resena.comentario}
            </Text>
          ) : null}
        </View>
      ))}
    </Seccion>
  );
}

const styles = StyleSheet.create({
  boton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    margin: 12,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand200,
  },
  botonTexto: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.brand800,
  },
  vacia: { paddingHorizontal: 12, paddingBottom: 12, textAlign: "center" },
  resena: {
    padding: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  sinBorde: { borderBottomWidth: 0 },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 9 },
  avatar: {
    height: 32,
    width: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.brand100,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.brand700,
  },
  autorTexto: { flex: 1 },
  autor: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.text,
    marginBottom: 2,
  },
  comentario: { color: colors.textMuted },
});

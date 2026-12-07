import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Heart } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, shadows, text } from "@/theme";
import { useFavoritos, type TipoFavorito } from "@/features/favorites/FavoritesProvider";

const FILTROS: { tipo: TipoFavorito; label: string }[] = [
  { tipo: "negocio", label: "Negocios" },
  { tipo: "producto", label: "Productos" },
];

export default function Favoritos() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { favoritos, quitar } = useFavoritos();
  const [filtro, setFiltro] = useState<TipoFavorito>("negocio");

  const visibles = favoritos.filter((f) => f.tipo === filtro);

  return (
    <View style={styles.pantalla}>
      <StatusBar style="dark" />

      <View style={[styles.cabecera, { paddingTop: insets.top + 14 }]}>
        <View style={styles.cabeceraTexto}>
          <Text style={text.h1}>Favoritos</Text>
          <Text style={text.caption}>
            {favoritos.length === 0
              ? "Todavía no guardaste nada"
              : `${favoritos.length} ${
                  favoritos.length === 1 ? "guardado" : "guardados"
                }`}
          </Text>
        </View>

        <View style={styles.cabeceraIcono}>
          <Heart size={19} color={colors.brand600} fill={colors.brand100} />
        </View>
      </View>

      <View style={styles.filtros}>
        {FILTROS.map((opcion) => {
          const activo = filtro === opcion.tipo;
          const total = favoritos.filter((f) => f.tipo === opcion.tipo).length;

          return (
            <Pressable
              key={opcion.tipo}
              onPress={() => setFiltro(opcion.tipo)}
              style={[styles.filtro, activo && styles.filtroActivo]}
              accessibilityRole="button"
              accessibilityState={{ selected: activo }}
            >
              <Text style={[styles.filtroTexto, activo && styles.filtroTextoActivo]}>
                {opcion.label} ({total})
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contenido}
      >
        {visibles.length === 0 ? (
          <View style={styles.vacio}>
            <View style={styles.vacioIcono}>
              <Heart size={24} color={colors.textSoft} strokeWidth={1.6} />
            </View>

            <Text style={[text.h2, styles.vacioTitulo]}>Nada por aquí</Text>
            <Text style={[text.caption, styles.vacioTexto]}>
              Toca el corazón de un negocio o producto para guardarlo y verlo
              aquí, incluso sin conexión.
            </Text>

            <Pressable
              onPress={() => router.push("/explorar")}
              style={styles.boton}
              accessibilityRole="button"
            >
              <Text style={styles.botonTexto}>Explorar</Text>
            </Pressable>
          </View>
        ) : (
          visibles.map((favorito) => (
            <Pressable
              key={`${favorito.tipo}:${favorito.slug}`}
              onPress={() =>
                favorito.ruta && router.push(favorito.ruta as never)
              }
              style={({ pressed }) => [
                styles.fila,
                shadows.card,
                pressed && styles.pulsado,
              ]}
              accessibilityLabel={favorito.nombre}
            >
              {favorito.imagen ? (
                <Image
                  source={{ uri: favorito.imagen }}
                  style={styles.imagen}
                  contentFit="cover"
                />
              ) : (
                <View style={[styles.imagen, styles.imagenVacia]}>
                  <Heart size={18} color={colors.brand300} />
                </View>
              )}

              <View style={styles.filaTexto}>
                <Text style={[text.h3, { fontSize: 14.5 }]} numberOfLines={2}>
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
                  quitar(favorito.tipo, favorito.slug);
                }}
                hitSlop={8}
                style={styles.quitar}
                accessibilityRole="button"
                accessibilityLabel={`Quitar ${favorito.nombre} de favoritos`}
              >
                <Heart
                  size={15}
                  color={colors.danger}
                  fill={colors.danger}
                  strokeWidth={2}
                />
              </Pressable>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  cabecera: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cabeceraTexto: { gap: 2 },
  cabeceraIcono: {
    height: 44,
    width: 44,
    borderRadius: radius.md,
    backgroundColor: colors.brand50,
    borderWidth: 1,
    borderColor: colors.brand100,
    alignItems: "center",
    justifyContent: "center",
  },
  filtros: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  filtro: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  filtroActivo: {
    backgroundColor: colors.brand50,
    borderColor: colors.brand200,
  },
  filtroTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
  },
  filtroTextoActivo: { color: colors.brand700 },
  contenido: {
    paddingHorizontal: 20,
    paddingBottom: 130,
    gap: 10,
  },
  vacio: { alignItems: "center", paddingTop: 50 },
  vacioIcono: {
    height: 60,
    width: 60,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  vacioTitulo: { marginTop: 14 },
  vacioTexto: { marginTop: 5, textAlign: "center", maxWidth: 280 },
  boton: {
    marginTop: 16,
    height: 44,
    paddingHorizontal: 22,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  botonTexto: { fontFamily: fonts.bold, fontSize: 13, color: colors.white },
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
  filaTexto: { flex: 1, gap: 2 },
  quitar: {
    height: 34,
    width: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
});

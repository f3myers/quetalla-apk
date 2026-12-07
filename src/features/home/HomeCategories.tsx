import { useRouter } from "expo-router";
import { LayoutGrid } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CategoriaIcono, tonoCategoria } from "@/components/ui/CategoryIcon";
import { colors, fonts, radius } from "@/theme";
import type { Categoria } from "@/types/category";
import HomeSection from "./HomeSection";

export default function HomeCategories({
  categorias,
  cargando,
  error,
  onReintentar,
}: {
  categorias: Categoria[] | null;
  cargando: boolean;
  error: string | null;
  onReintentar: () => void;
}) {
  const router = useRouter();

  return (
    <HomeSection
      title="Explora por categorías"
      accion="Ver todas"
      icon={LayoutGrid}
      onPress={() => router.push("/explorar")}
      cargando={cargando && !categorias?.length}
      error={error}
      onReintentar={onReintentar}
      vacio={!categorias?.length ? "Todavía no hay categorías disponibles." : undefined}
    >
      {(categorias ?? []).map((categoria) => {
        const tono = tonoCategoria(categoria.slug);

        return (
          <Pressable
            key={categoria.slug}
            onPress={() =>
              router.push({
                pathname: "/explorar",
                params: { tab: "negocio", categoria: categoria.nombre },
              })
            }
            style={({ pressed }) => [styles.categoria, pressed && styles.pulsado]}
            accessibilityRole="button"
            accessibilityLabel={`Explorar ${categoria.nombre}`}
          >
            <View style={[styles.icono, { backgroundColor: tono.fondo }]}>
              <CategoriaIcono slug={categoria.slug} size={21} color={tono.color} />
            </View>
            <Text style={styles.nombre} numberOfLines={2}>
              {categoria.nombre}
            </Text>
          </Pressable>
        );
      })}
    </HomeSection>
  );
}

const styles = StyleSheet.create({
  categoria: { width: 76, alignItems: "center", gap: 9 },
  icono: {
    height: 56,
    width: 56,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  nombre: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 15,
    textAlign: "center",
    color: colors.text,
  },
  pulsado: { opacity: 0.75 },
});

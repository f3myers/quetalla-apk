import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import SectionHeader from "@/components/ui/SectionHeader";
import { ErrorState } from "@/components/ui/States";
import { colors, text } from "@/theme";

type HomeSectionProps = {
  title: string;
  accion?: string;
  icon: LucideIcon;
  onPress: () => void;
  cargando: boolean;
  error: string | null;
  onReintentar: () => void;
  vacio?: string;
  vertical?: boolean;
  children: ReactNode;
};

export default function HomeSection({
  title,
  accion = "Ver todos",
  icon,
  onPress,
  cargando,
  error,
  onReintentar,
  vacio,
  vertical = false,
  children,
}: HomeSectionProps) {
  return (
    <View>
      <View style={styles.cabecera}>
        <SectionHeader title={title} accion={accion} icon={icon} onPress={onPress} />
      </View>

      {cargando ? (
        <View style={styles.cargando}>
          <ActivityIndicator color={colors.brand600} accessibilityLabel={`Cargando ${title}`} />
        </View>
      ) : error ? (
        <ErrorState mensaje={error} onReintentar={onReintentar} />
      ) : vacio ? (
        <Text style={[text.caption, styles.vacio]}>{vacio}</Text>
      ) : vertical ? (
        <View style={styles.lista}>{children}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carrusel}
        >
          {children}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cabecera: { paddingHorizontal: 20 },
  cargando: { paddingVertical: 26, alignItems: "center" },
  vacio: { paddingHorizontal: 20, paddingVertical: 18 },
  carrusel: { gap: 14, paddingHorizontal: 20, paddingVertical: 6 },
  lista: { gap: 14, paddingHorizontal: 20, paddingVertical: 6 },
});

import { BlurView } from "expo-blur";
import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, shadows, text } from "@/theme";

/**
 * Hoja inferior común a las fichas de la app: cristal sobre el contenido,
 * cabecera fija, cuerpo con scroll y pie fijo. Replica el patrón de los
 * modales de la web sin repetir estilos en cada pantalla.
 */
export function Sheet({
  header,
  footer,
  onClose,
  children,
  maxHeight = "90%",
}: {
  header: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  maxHeight?: string;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.velo}>
        <BlurView intensity={24} tint="dark" style={styles.capa} />
        <Pressable
          style={styles.capa}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
        />

        <View
          style={[styles.hoja, { maxHeight, paddingBottom: insets.bottom + 12 }]}
        >
          <View style={styles.asa} />
          {header}

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contenido}
          >
            {children}
          </ScrollView>

          {footer}
        </View>
      </View>
    </Modal>
  );
}

export function SheetHeader({
  icon,
  eyebrow,
  title,
  subtitle,
  onClose,
}: {
  icon: ReactNode;
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  onClose: () => void;
}) {
  return (
    <View style={styles.cabecera}>
      <View style={styles.cabeceraIcono}>{icon}</View>

      <View style={styles.cabeceraTexto}>
        {eyebrow ? (
          <Text style={[text.eyebrow, { color: colors.brand600 }]} numberOfLines={1}>
            {eyebrow}
          </Text>
        ) : null}

        <Text style={[text.h2, styles.titulo]} numberOfLines={2}>
          {title}
        </Text>

        {subtitle}
      </View>

      <Pressable
        onPress={onClose}
        hitSlop={8}
        style={styles.cerrar}
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
      >
        <X size={15} color={colors.textMuted} strokeWidth={2.4} />
      </Pressable>
    </View>
  );
}

export function SheetSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.seccion}>
      <Text style={[text.eyebrow, styles.seccionTitulo]}>{title}</Text>
      {children}
    </View>
  );
}

export function InfoChip({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.chip}>
      <View style={styles.chipIcono}>{icon}</View>
      <View style={styles.chipTexto}>
        <Text style={[text.eyebrow, { color: colors.textSoft }]}>{label}</Text>
        <Text style={styles.chipValor} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

export function SheetButton({
  label,
  icon,
  onPress,
  tone = "primary",
  disabled,
}: {
  label: string;
  icon?: ReactNode;
  onPress: () => void;
  tone?: "primary" | "success" | "ghost";
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.boton,
        tone === "success" && styles.botonExito,
        tone === "ghost" && styles.botonFantasma,
        disabled && styles.botonInactivo,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
    >
      {icon}
      <Text
        style={[
          styles.botonTexto,
          tone === "ghost" && styles.botonTextoFantasma,
          disabled && styles.botonTextoInactivo,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  velo: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: colors.overlaySoft,
  },
  capa: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  hoja: {
    ...shadows.sheet,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: 8,
  },
  asa: {
    alignSelf: "center",
    height: 4,
    width: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  cabeceraIcono: {
    height: 38,
    width: 38,
    borderRadius: radius.icon,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
  },
  cabeceraTexto: { flex: 1, gap: 3 },
  titulo: { fontSize: 16 },
  cerrar: {
    height: 30,
    width: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  contenido: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 16,
  },
  seccion: { gap: 7 },
  seccionTitulo: { color: colors.textSoft },
  chip: {
    flexGrow: 1,
    flexBasis: "46%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  chipIcono: {
    height: 24,
    width: 24,
    borderRadius: radius.xs,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
  },
  chipTexto: { flex: 1, gap: 1 },
  chipValor: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.text },
  boton: {
    marginHorizontal: 16,
    marginTop: 10,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.brand600,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  botonExito: { backgroundColor: colors.success },
  botonFantasma: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  botonInactivo: { backgroundColor: colors.line },
  botonTexto: { fontFamily: fonts.bold, fontSize: 13, color: colors.white },
  botonTextoFantasma: { color: colors.text },
  botonTextoInactivo: { color: colors.textMuted },
});

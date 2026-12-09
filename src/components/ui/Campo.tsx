import { Eye, EyeOff } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
} from "react-native";
import { colors, fonts, radius, text } from "@/theme";
import { entradaBase } from "@/components/ui/entradaBase";

type Props = {
  etiqueta: string;
  valor: string;
  onChangeText: (valor: string) => void;
  placeholder?: string;
  icono?: ReactNode;
  error?: string | null;
  seguro?: boolean;
  editable?: boolean;
  multiline?: boolean;
  maxLength?: number;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps["autoCapitalize"];
  autoComplete?: TextInputProps["autoComplete"];
  textContentType?: TextInputProps["textContentType"];
  ayuda?: string;
  children?: ReactNode;
};

/** Campo de formulario con etiqueta, icono, ojo para contraseñas y error. */
export default function Campo({
  etiqueta,
  valor,
  onChangeText,
  placeholder,
  icono,
  error,
  seguro,
  editable = true,
  multiline,
  maxLength,
  keyboardType,
  autoCapitalize = "none",
  autoComplete,
  textContentType,
  ayuda,
  children,
}: Props) {
  const [enfocado, setEnfocado] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>

      <View
        style={[
          styles.caja,
          multiline && styles.cajaAlta,
          enfocado && styles.cajaEnfocada,
          error ? styles.cajaError : null,
          !editable && styles.cajaApagada,
        ]}
      >
        {icono ? <View style={styles.icono}>{icono}</View> : null}

        <TextInput
          value={valor}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSoft}
          secureTextEntry={seguro && !visible}
          editable={editable}
          multiline={multiline}
          maxLength={maxLength}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          textContentType={textContentType}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
          style={[styles.entrada, multiline && styles.entradaAlta]}
        />

        {seguro ? (
          <Pressable
            onPress={() => setVisible((actual) => !actual)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              visible ? "Ocultar contraseña" : "Mostrar contraseña"
            }
          >
            {visible ? (
              <EyeOff size={18} color={colors.textSoft} />
            ) : (
              <Eye size={18} color={colors.textSoft} />
            )}
          </Pressable>
        ) : null}

        {children}
      </View>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : ayuda ? (
        <Text style={styles.ayuda}>{ayuda}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 6 },
  etiqueta: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.text,
  },
  caja: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.field,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cajaAlta: { minHeight: 96, alignItems: "flex-start", paddingVertical: 12 },
  cajaEnfocada: { borderColor: colors.brand400, backgroundColor: colors.brand50 },
  cajaError: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  cajaApagada: { backgroundColor: colors.background },
  icono: { opacity: 0.9 },
  entrada: {
    ...entradaBase,
    flex: 1,
    paddingVertical: 12,
    fontSize: 14.5,
  },
  entradaAlta: { minHeight: 72, textAlignVertical: "top" },
  error: {
    ...text.caption,
    color: colors.dangerText,
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  ayuda: { ...text.caption, fontSize: 11.5, color: colors.textSoft },
});
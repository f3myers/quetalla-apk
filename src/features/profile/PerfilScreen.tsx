import { Redirect, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useSesion } from "@/features/auth/SessionProvider";
import PerfilForm from "@/features/profile/PerfilForm";
import { colors } from "@/theme";

export default function PerfilScreen() {
  const router = useRouter();
  const { token, usuario, cargando, cargandoPerfil } = useSesion();

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
      </View>
    );
  }

  if (!token) {
    return <Redirect href={"/login?next=%2Fperfil" as never} />;
  }

  if (cargandoPerfil && !usuario) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
        <Text style={styles.texto}>Cargando tu perfil…</Text>
      </View>
    );
  }

  return (
    <PerfilForm
      modo="edicion"
      onGuardado={() =>
        router.canGoBack() ? router.back() : router.replace("/cuenta")
      }
    />
  );
}

const styles = StyleSheet.create({
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.background,
  },
  texto: { fontFamily: "PlusJakartaSans_500Medium", color: colors.textMuted },
});
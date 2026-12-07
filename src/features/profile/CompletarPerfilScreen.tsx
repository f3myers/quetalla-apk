import {
  Redirect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { destinoSeguro } from "@/features/auth/navigation";
import { useSesion } from "@/features/auth/SessionProvider";
import PerfilForm from "@/features/profile/PerfilForm";
import { colors } from "@/theme";

export default function CompletarPerfilScreen() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { token, usuario, cargando, cargandoPerfil, errorPerfil } =
    useSesion();

  const destino = destinoSeguro(next);

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
        <Text style={styles.texto}>Comprobando tu cuenta…</Text>
      </View>
    );
  }

  if (!token) {
    return (
      <Redirect
        href={
          `/login?next=${encodeURIComponent(`/completar-perfil?next=${encodeURIComponent(destino)}`)}` as never
        }
      />
    );
  }

  if (cargandoPerfil && !usuario && !errorPerfil) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={colors.brand600} />
        <Text style={styles.texto}>Cargando tu perfil…</Text>
      </View>
    );
  }

  return (
    <PerfilForm
      modo="alta"
      onGuardado={() => router.replace(destino as never)}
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
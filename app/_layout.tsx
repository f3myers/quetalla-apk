import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSesion, SessionProvider } from "@/features/auth/SessionProvider";
import { CartProvider } from "@/features/cart/CartProvider";
import { FavoritesProvider } from "@/features/favorites/FavoritesProvider";
import PushNotifications from "@/features/notifications/usePushNotifications";
import PromocionesToast from "@/components/ui/PromocionesToast";
import "@/lib/alertaWeb";
import { colors } from "@/theme";

/**
 * Puerta de entrada: sin sesión solo existen las pantallas de acceso.
 * La app no se usa como invitado; hay que entrar o crear cuenta al abrirla.
 */
function AppStack() {
  const { session, cargando } = useSesion();

  if (cargando) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator color={colors.brand600} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Protected guard={Boolean(session)}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="carrito" options={{ presentation: "modal" }} />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="completar-perfil" />
        <Stack.Screen name="perfil" />
        <Stack.Screen name="pedidos" />
        <Stack.Screen name="pedido/[token]" />
        <Stack.Screen name="notificaciones" />
        <Stack.Screen name="panel/[rol]" />
        <Stack.Screen name="panel/nuevo-negocio" />
        <Stack.Screen name="panel/negocio/[id]/index" />
        <Stack.Screen name="panel/negocio/[id]/editar" />
        <Stack.Screen name="estadisticas" />
        <Stack.Screen name="planes" />
        <Stack.Screen name="sobre-nosotros" />
        <Stack.Screen name="legal" />
        <Stack.Screen name="negocio/[slug]" />
      </Stack.Protected>

      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      {/* Enlace del correo: debe abrirse con o sin sesión de recuperación. */}
      <Stack.Screen name="nueva-contrasena" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fuentesCargadas] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!fuentesCargadas) return null;

  return (
    <SafeAreaProvider>
      <SessionProvider>
        <CartProvider>
          <FavoritesProvider>
            <StatusBar style="dark" />
            <View style={styles.app}>
              <AppStack />
              <PushNotifications />
              <PromocionesToast />
            </View>
          </FavoritesProvider>
        </CartProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
  cargando: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
});

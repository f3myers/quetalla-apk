import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";
import { useSesion } from "@/features/auth/SessionProvider";
import {
  desregistrarPush,
  registrarPush,
} from "@/features/notifications/push";
import { rutaDeAviso } from "@/features/notifications/rutas";

/**
 * Mantiene el token del teléfono atado a la cuenta con sesión.
 * También abre la pantalla indicada cuando se toca una notificación.
 */
export function usePushNotifications() {
  const router = useRouter();
  const { session } = useSesion();
  const usuarioId = session?.user.id ?? null;
  const token = session?.access_token ?? null;

  useEffect(() => {
    if (!usuarioId || !token) return;

    void registrarPush(token).catch(() => undefined);

    return () => {
      void desregistrarPush(token);
    };
    // El token de acceso cambia al renovarse; el teléfono no hace falta
    // registrarlo otra vez por eso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuarioId]);

  useEffect(() => {
    if (Platform.OS === "web") return;

    function abrir(respuesta: Notifications.NotificationResponse | null) {
      const url = respuesta?.notification.request.content.data?.url;

      if (typeof url === "string") {
        router.push(rutaDeAviso(url) as never);
      }
    }

    void Notifications.getLastNotificationResponseAsync().then(abrir);

    const suscripcion =
      Notifications.addNotificationResponseReceivedListener(abrir);

    return () => suscripcion.remove();
  }, [router]);
}

/** Componente invisible que activa los avisos push en toda la app. */
export default function PushNotifications() {
  usePushNotifications();
  return null;
}

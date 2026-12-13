import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { EAS_PROJECT_ID } from "@/config/env";
import { apiDelete, apiPost } from "@/services/api";

/**
 * Registro del teléfono para notificaciones push.
 * En web o en un emulador no hay token de Expo: se omite sin romper la app.
 */

let tokenRegistrado: string | null = null;
let avisoProyectoMostrado = false;

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

function projectIdExpo(): string {
  if (EAS_PROJECT_ID) return EAS_PROJECT_ID;

  const config = Constants.expoConfig as
    | { extra?: { eas?: { projectId?: string } } }
    | null;
  const eas = Constants.easConfig as { projectId?: string } | undefined;

  return config?.extra?.eas?.projectId ?? eas?.projectId ?? "";
}

/** Pide permiso, obtiene el token de Expo y lo guarda en el servidor. */
export async function registrarPush(
  tokenAcceso: string,
): Promise<string | null> {
  if (Platform.OS === "web" || !Device.isDevice) return null;

  const proyecto = projectIdExpo();

  if (!proyecto) {
    if (!avisoProyectoMostrado) {
      avisoProyectoMostrado = true;
      console.warn(
        "[push] falta EXPO_PUBLIC_EAS_PROJECT_ID; no se pueden registrar avisos.",
      );
    }
    return null;
  }

  let permiso = await Notifications.getPermissionsAsync();

  if (permiso.status !== "granted") {
    permiso = await Notifications.requestPermissionsAsync();
  }

  if (permiso.status !== "granted") return null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Avisos de QuéTalla",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#7c3aed",
    });
  }

  const resultado = await Notifications.getExpoPushTokenAsync({
    projectId: proyecto,
  });
  const token = resultado.data;

  await apiPost(
    "/api/push/dispositivo",
    {
      token,
      plataforma: Platform.OS === "android" ? "android" : "ios",
    },
    { token: tokenAcceso },
  );

  tokenRegistrado = token;

  return token;
}

/** Quita el teléfono de la cuenta al cerrar sesión. */
export async function desregistrarPush(
  tokenAcceso: string,
): Promise<void> {
  if (!tokenRegistrado) return;

  const token = tokenRegistrado;
  tokenRegistrado = null;

  await apiDelete(
    "/api/push/dispositivo",
    { token },
    { token: tokenAcceso },
  ).catch(() => undefined);
}

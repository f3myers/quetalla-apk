import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";
import {
  SUPABASE_ANON_KEY,
  SUPABASE_CONFIGURADO,
  SUPABASE_URL,
} from "@/config/env";

/**
 * Cliente de Supabase para la app. La sesión vive en AsyncStorage (también en
 * web, donde AsyncStorage usa localStorage) y el refresh token se renueva solo.
 * `detectSessionInUrl` queda apagado: en la app no hay redirecciones OAuth.
 */
export const supabase = SUPABASE_CONFIGURADO
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    })
  : null;

if (Platform.OS !== "web" && supabase) {
  AppState.addEventListener("change", (estado) => {
    if (estado === "active") {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { cleanup } from "@testing-library/react-native";

jest.mock("expo-router", () => jest.requireActual("expo-router"));

jest.mock("@expo-google-fonts/plus-jakarta-sans", () => ({
  useFonts: () => [true],
  PlusJakartaSans_400Regular: "PlusJakartaSans_400Regular",
  PlusJakartaSans_500Medium: "PlusJakartaSans_500Medium",
  PlusJakartaSans_600SemiBold: "PlusJakartaSans_600SemiBold",
  PlusJakartaSans_700Bold: "PlusJakartaSans_700Bold",
  PlusJakartaSans_800ExtraBold: "PlusJakartaSans_800ExtraBold",
}));

jest.mock("@/features/auth/SessionProvider", () => {
  const React = require("react");

  const sesion = {
    configurado: true,
    session: null,
    token: null,
    usuario: null,
    cargando: false,
    cargandoPerfil: false,
    errorPerfil: null,
    iniciarSesion: jest.fn(async () => ({})),
    registrarse: jest.fn(async () => ({})),
    recuperarContrasena: jest.fn(async () => ({})),
    cerrarSesion: jest.fn(async () => undefined),
    refrescarPerfil: jest.fn(async () => null),
  };

  return {
    SessionProvider: ({ children }: { children?: unknown }) =>
      React.createElement(React.Fragment, null, children),
    useSesion: () => sesion,
    useSesionRequerida: () => ({ listo: false, usuario: null }),
  };
});

import { renderRouter, screen } from "expo-router/testing-library";

const RUTAS_PRIVADAS = [
  "/planes",
  "/estadisticas",
  "/panel/negocio/123",
  "/panel/negocio/123/editar?admin=1",
];

afterEach(() => {
  cleanup();
  jest.useRealTimers();
});

describe("acceso obligatorio", () => {
  it.each(RUTAS_PRIVADAS)(
    "%s sin sesión lleva a /login",
    async (ruta) => {
      const resultado = await renderRouter("./app", { initialUrl: ruta });

      expect(resultado.getPathname()).toBe("/login");
      expect(screen.getByText("Bienvenido de vuelta")).toBeTruthy();
      // La primera pantalla no debe ofrecer una flecha para volver.
      expect(screen.queryByLabelText("Volver")).toBeNull();
    },
    15000,
  );
});

import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

jest.mock("expo-router", () => {
  const push = jest.fn();
  return {
    __push: push,
    useRouter: () => ({
      push,
      back: jest.fn(),
      replace: jest.fn(),
      canGoBack: () => true,
    }),
    Redirect: () => null,
  };
});

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock("@/features/auth/SessionProvider", () => ({
  useSesion: () => ({
    token: "token-prueba",
    cargando: false,
    usuario: { nombre: "Cliente" },
  }),
}));

const mockAvisos = [
  {
    id: "aviso-pedido",
    titulo: "Tu pedido va en camino",
    mensaje: "El mensajero salió del negocio.",
    tipo: "pedido",
    leida: false,
    url: "/pedido/token-123",
    creadaEn: new Date().toISOString(),
  },
  {
    id: "aviso-solicitud",
    titulo: "Nueva solicitud de mensajero",
    mensaje: "Una persona quiere repartir.",
    tipo: "solicitud",
    leida: false,
    url: "/admin",
    creadaEn: new Date().toISOString(),
  },
];

jest.mock("@/features/notifications/api", () => ({
  listarNotificaciones: jest.fn(async () => mockAvisos),
  marcarNotificacion: jest.fn(async () => undefined),
  eliminarNotificacion: jest.fn(async () => undefined),
}));

import NotificacionesScreen from "../src/features/notifications/NotificacionesScreen";

const push = (jest.requireMock("expo-router") as { __push: jest.Mock })
  .__push;
const { marcarNotificacion } = jest.requireMock(
  "@/features/notifications/api",
) as { marcarNotificacion: jest.Mock };

beforeEach(() => {
  push.mockClear();
  marcarNotificacion.mockClear();
});

describe("avisos", () => {
  it("abre el pedido relacionado y lo marca como leído", async () => {
    const { getByText } = await render(<NotificacionesScreen />);

    await waitFor(() =>
      expect(getByText("Tu pedido va en camino")).toBeTruthy(),
    );

    await fireEvent.press(getByText("Tu pedido va en camino"));

    expect(push).toHaveBeenCalledWith("/pedido/token-123");
    expect(marcarNotificacion).toHaveBeenCalledWith(
      "token-prueba",
      "aviso-pedido",
    );
  });

  it("abre la sección de solicitudes de un aviso antiguo", async () => {
    const { getByText } = await render(<NotificacionesScreen />);

    await waitFor(() =>
      expect(getByText("Nueva solicitud de mensajero")).toBeTruthy(),
    );

    await fireEvent.press(getByText("Nueva solicitud de mensajero"));

    expect(push).toHaveBeenCalledWith(
      "/panel/administrador?seccion=solicitudes",
    );
  });
});

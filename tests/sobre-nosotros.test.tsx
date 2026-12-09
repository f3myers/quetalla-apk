import { describe, expect, it, jest } from "@jest/globals";
import { render, fireEvent } from "@testing-library/react-native";
import React from "react";

jest.mock("expo-router", () => {
  const push = jest.fn();
  return {
    __push: push,
    useRouter: () => ({
      push,
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: () => true,
    }),
  };
});

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  SafeAreaProvider: ({ children }: { children?: unknown }) => children ?? null,
}));

import SobreNosotrosScreen from "../src/features/info/SobreNosotrosScreen";

const push = (jest.requireMock("expo-router") as { __push: jest.Mock })
  .__push;

beforeEach(() => {
  push.mockClear();
});

describe("SobreNosotrosScreen", () => {
  it("enseña todas las secciones de la página", async () => {
    const { getByText } = await render(<SobreNosotrosScreen />);

    expect(getByText("Cuba también se descubre cerca.")).toBeTruthy();
    expect(getByText("Para qué existe")).toBeTruthy();
    expect(getByText("Qué encuentras aquí")).toBeTruthy();
    expect(getByText("Cómo funciona")).toBeTruthy();
    expect(getByText("Si tienes un negocio")).toBeTruthy();
    expect(getByText("Si quieres repartir")).toBeTruthy();
  });

  it("explica los cuatro pasos de uso", async () => {
    const { getByText } = await render(<SobreNosotrosScreen />);

    expect(getByText("Elige tu municipio")).toBeTruthy();
    expect(getByText("Explora o busca")).toBeTruthy();
    expect(getByText("Guarda y pide")).toBeTruthy();
    expect(getByText("Sigue tu pedido")).toBeTruthy();
  });

  it("lleva a Explorar desde el último botón", async () => {
    const { getByText } = await render(<SobreNosotrosScreen />);
    fireEvent.press(getByText("Explorar negocios"));
    expect(push).toHaveBeenCalledWith("/explorar");
  });

  it("lleva a Mi cuenta desde el bloque de negocio", async () => {
    const { getByText } = await render(<SobreNosotrosScreen />);
    fireEvent.press(getByText("Ir a mi cuenta"));
    expect(push).toHaveBeenCalledWith("/cuenta");
  });
});

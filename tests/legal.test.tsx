import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  }),
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

import LegalScreen from "../src/features/info/LegalScreen";

describe("LegalScreen", () => {
  it("muestra los términos y ya no el aviso de preparación", async () => {
    const { getByText, queryByText } = await render(<LegalScreen />);

    expect(getByText("Términos de uso")).toBeTruthy();
    expect(getByText("Qué es QuéTalla")).toBeTruthy();
    expect(getByText("Pedidos y pagos")).toBeTruthy();
    expect(queryByText("Documentos en preparación")).toBeNull();
  });

  it("cambia a la política de privacidad", async () => {
    const { getByText } = await render(<LegalScreen />);

    await fireEvent.press(getByText("Privacidad"));

    expect(getByText("Política de privacidad")).toBeTruthy();
    expect(getByText("Datos que recogemos")).toBeTruthy();
    expect(getByText("Tus derechos")).toBeTruthy();
  });
});

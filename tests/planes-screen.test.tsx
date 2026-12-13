import { describe, expect, it, jest } from "@jest/globals";
import { render, fireEvent } from "@testing-library/react-native";
import { Linking } from "react-native";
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

import PlanesScreen from "../src/features/plans/PlanesScreen";

const push = (jest.requireMock("expo-router") as { __push: jest.Mock })
  .__push;

beforeEach(() => {
  push.mockClear();
});

describe("PlanesScreen", () => {
  it("muestra los cuatro planes con su nombre", async () => {
    const { getByText } = await render(<PlanesScreen />);

    expect(getByText("Gratis")).toBeTruthy();
    expect(getByText("Negocio")).toBeTruthy();
    expect(getByText("Negocio Pro")).toBeTruthy();
    expect(getByText("Mensajero")).toBeTruthy();
  });

  it("marca el plan Pro como recomendado", async () => {
    const { getByText } = await render(<PlanesScreen />);
    expect(getByText("Recomendado")).toBeTruthy();
  });

  it("enseña los límites del plan Negocio", async () => {
    const { getByText } = await render(<PlanesScreen />);

    expect(getByText("1 negocio")).toBeTruthy();
    expect(getByText("20 productos")).toBeTruthy();
    expect(getByText("2 empleos/mes")).toBeTruthy();
    expect(getByText("2 eventos/mes")).toBeTruthy();
  });

  it("no enseña límites en los planes sin catálogo", async () => {
    const { queryByText, getAllByText } = await render(<PlanesScreen />);

    // Solo el plan Pro no tiene tope de productos: una vez como límite
    // y otra como beneficio.
    expect(getAllByText("Productos sin límite")).toHaveLength(2);
    expect(queryByText("0 productos")).toBeNull();
    expect(queryByText("0 negocios")).toBeNull();
  });

  it("empieza en pago mensual y muestra esos precios", async () => {
    const { getByText, getAllByText } = await render(<PlanesScreen />);

    expect(getByText("Mensual")).toBeTruthy();
    expect(getByText("500 CUP")).toBeTruthy();
    expect(getByText("1.000 CUP")).toBeTruthy();
    expect(getAllByText("/mes")).toHaveLength(2);
  });

  it("muestra el precio del semestre al elegir pago semestral", async () => {
    const { getByText, getAllByText, getByRole } = await render(<PlanesScreen />);

    await fireEvent.press(getByRole("button", { name: "Semestral" }));

    expect(getByText("2.700 CUP")).toBeTruthy();
    expect(getByText("5.400 CUP")).toBeTruthy();
    expect(getAllByText("/semestre")).toHaveLength(2);
    expect(getByText("Ahorras 300 CUP")).toBeTruthy();
    expect(getByText("Ahorras 600 CUP")).toBeTruthy();
  });

  it("muestra el precio del año al elegir pago anual", async () => {
    const { getByText, getAllByText, getByRole } = await render(<PlanesScreen />);

    await fireEvent.press(getByRole("button", { name: "Anual" }));

    expect(getByText("4.800 CUP")).toBeTruthy();
    expect(getByText("9.600 CUP")).toBeTruthy();
    expect(getAllByText("/año")).toHaveLength(2);
    expect(getByText("Ahorras 1.200 CUP")).toBeTruthy();
    expect(getByText("Ahorras 2.400 CUP")).toBeTruthy();
  });

  it("mantiene sin costo los planes gratuitos al cambiar el periodo", async () => {
    const { getByText, getAllByText, getByRole } = await render(<PlanesScreen />);

    await fireEvent.press(getByRole("button", { name: "Anual" }));

    expect(getAllByText("Sin costo").length).toBeGreaterThanOrEqual(2);
  });

  it("lleva a la cuenta al elegir un plan de negocio", async () => {
    const { getByText } = await render(<PlanesScreen />);
    await fireEvent.press(getByText("Elegir Negocio"));
    expect(push).toHaveBeenCalledWith("/cuenta");
  });

  it("lleva al registro al empezar gratis", async () => {
    const { getByText } = await render(<PlanesScreen />);
    await fireEvent.press(getByText("Empezar gratis"));
    expect(push).toHaveBeenCalledWith("/registro");
  });

  it("muestra Pagar por WhatsApp solo en los planes de pago", async () => {
    const { getAllByText } = await render(<PlanesScreen />);

    expect(getAllByText("Pagar por WhatsApp")).toHaveLength(2);
  });

  it("abre el WhatsApp del administrador con el plan y el periodo elegido", async () => {
    const abrir = jest
      .spyOn(Linking, "openURL")
      .mockImplementation(async () => undefined);
    const { getAllByText, getByRole } = await render(<PlanesScreen />);

    await fireEvent.press(getByRole("button", { name: "Semestral" }));
    await fireEvent.press(getAllByText("Pagar por WhatsApp")[0]);

    expect(abrir).toHaveBeenCalledWith(
      expect.stringContaining("https://wa.me/5355500000"),
    );
    expect(abrir).toHaveBeenCalledWith(
      expect.stringContaining(encodeURIComponent("plan Negocio")),
    );
    expect(abrir).toHaveBeenCalledWith(
      expect.stringContaining(encodeURIComponent("semestral")),
    );
    expect(abrir).toHaveBeenCalledWith(
      expect.stringContaining(encodeURIComponent("2.700 CUP")),
    );

    abrir.mockRestore();
  });

  it("explica cómo funciona el cobro y avisa de que no es automático", async () => {
    const { getByText } = await render(<PlanesScreen />);

    expect(getByText("Cómo funciona el cobro")).toBeTruthy();
    expect(getByText("Eliges el plan")).toBeTruthy();
    expect(
      getByText(/El cobro automático todavía no está activo/),
    ).toBeTruthy();
  });
});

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

import BannerCarrusel from "../src/components/ui/BannerCarrusel";

const push = (jest.requireMock("expo-router") as { __push: jest.Mock })
  .__push;

beforeEach(() => {
  push.mockClear();
});

describe("BannerCarrusel", () => {
  it("muestra las dos láminas en el mismo componente", async () => {
    const { getByText } = await render(<BannerCarrusel />);

    expect(getByText("Nuevo en QuéTalla")).toBeTruthy();
    expect(getByText("Conoce quién está detrás.")).toBeTruthy();
    expect(getByText("Invita a tus amigos")).toBeTruthy();
    expect(
      getByText("Tu ciudad se descubre mejor entre varios."),
    ).toBeTruthy();
  });

  it("lleva a Sobre nosotros al pulsar la promoción", async () => {
    const { getByLabelText } = await render(<BannerCarrusel />);
    fireEvent.press(getByLabelText("Conoce QuéTalla"));
    expect(push).toHaveBeenCalledWith("/sobre-nosotros");
  });

  it("trae un punto para cada lámina", async () => {
    const { getByLabelText } = await render(<BannerCarrusel />);
    expect(getByLabelText("Ver promoción")).toBeTruthy();
    expect(getByLabelText("Ver invitación")).toBeTruthy();
  });
});

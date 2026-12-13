import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render } from "@testing-library/react-native";
import React from "react";

jest.mock("expo-router", () => {
  const push = jest.fn();
  return {
    __push: push,
    useRouter: () => ({ push }),
    usePathname: () => "/",
  };
});

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock("@/features/auth/SessionProvider", () => ({
  useSesion: () => ({ session: { access_token: "prueba" } }),
}));

import PromocionesToast from "../src/components/ui/PromocionesToast";

const push = (jest.requireMock("expo-router") as { __push: jest.Mock })
  .__push;

beforeEach(() => {
  jest.useFakeTimers();
  push.mockClear();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("promociones pequeñas", () => {
  it("aparece sola después de un rato", async () => {
    const { queryByText, getByText } = await render(<PromocionesToast />);

    expect(queryByText("Publica tu negocio")).toBeNull();

    await act(async () => {
      jest.advanceTimersByTime(18_000);
    });

    expect(getByText("Publica tu negocio")).toBeTruthy();
  });

  it("lleva a publicar un negocio al pulsar Ver", async () => {
    const { getByLabelText } = await render(<PromocionesToast />);

    await act(async () => {
      jest.advanceTimersByTime(18_000);
    });

    await fireEvent.press(getByLabelText("Ver Publica tu negocio"));

    expect(push).toHaveBeenCalledWith("/panel/nuevo-negocio");
  });

  it("se puede cerrar", async () => {
    const { getByLabelText, queryByText } = await render(
      <PromocionesToast />,
    );

    await act(async () => {
      jest.advanceTimersByTime(18_000);
    });

    await fireEvent.press(getByLabelText("Cerrar promoción"));

    expect(queryByText("PARA VENDER MÁS")).toBeNull();
  });
});

import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import ActividadResumen from "../src/features/profile/ActividadResumen";
import type { PedidoDetalle } from "../src/types/order";

const pedido: PedidoDetalle = {
  id: "1",
  token: "t",
  estado: "pendiente",
  tipoEntrega: "domicilio",
  moneda: "CUP",
  subtotal: 10,
  importeMensajeria: 0,
  impuestoQueTalla: 0,
  total: 10,
  cobrado: false,
  direccionEntrega: null,
  referenciaEntrega: null,
  observaciones: null,
  fechaSolicitada: "2026-12-08",
  fechaEntrega: null,
  creadoEn: "2026-12-08T10:00:00Z",
  municipio: "Habana",
  contacto: { nombre: "Test", correo: "t@t.com", telefono: "555" },
  items: [],
  historial: [],
  reparto: null,
};

describe("ActividadResumen", () => {
  it("renders empty state when no activity", async () => {
    const onExplorar = jest.fn();
    const onVer = jest.fn();
    const { getByText } = await render(
      <ActividadResumen pedidos={[]} totalFavoritos={0} onExplorar={onExplorar} onVerEstadisticas={onVer} />,
    );
    expect(getByText("Aquí empezará tu actividad")).toBeTruthy();
    expect(getByText("Explorar negocios")).toBeTruthy();
  });

  it("renders populated state with counts", async () => {
    const onExplorar = jest.fn();
    const onVer = jest.fn();
    const { getByText } = await render(
      <ActividadResumen pedidos={[pedido]} totalFavoritos={3} onExplorar={onExplorar} onVerEstadisticas={onVer} />,
    );
    expect(getByText("1")).toBeTruthy();
    expect(getByText("3")).toBeTruthy();
    expect(getByText("Ver mis estadísticas")).toBeTruthy();
  });

  it("calls onExplorar when button pressed in empty state", async () => {
    const onExplorar = jest.fn();
    const onVer = jest.fn();
    const { getByText } = await render(
      <ActividadResumen pedidos={[]} totalFavoritos={0} onExplorar={onExplorar} onVerEstadisticas={onVer} />,
    );
    fireEvent.press(getByText("Explorar negocios"));
    expect(onExplorar).toHaveBeenCalled();
  });
});

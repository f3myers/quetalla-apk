import { formatearNumero, redondearDinero, precioConDescuento } from "../src/lib/money";

describe("money", () => {
  it("formats a number without decimals", () => {
    expect(formatearNumero(1234.5)).toBe("1.235");
  });

  it("rounds money to two decimals", () => {
    expect(redondearDinero(1.236)).toBe(1.24);
  });

  it("applies a discount percentage", () => {
    expect(precioConDescuento(100, 20)).toBe(80);
  });
});

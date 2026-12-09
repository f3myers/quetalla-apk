import { describe, expect, it } from "@jest/globals";
import { entradaBase } from "../src/components/ui/entradaBase";

describe("estilo base de los campos de texto", () => {
  it("quita el borde propio del campo", () => {
    expect(entradaBase.borderWidth).toBe(0);
    expect(entradaBase.backgroundColor).toBe("transparent");
  });

  it("quita el recuadro de foco del navegador", () => {
    expect(entradaBase.outlineWidth).toBe(0);
    expect(entradaBase.outlineColor).toBe("transparent");
  });

  it("no lleva relleno ni ancho fijo, para que cada formulario lo ponga", () => {
    expect(entradaBase.padding).toBe(0);
    expect(entradaBase.minWidth).toBe(0);
  });
});

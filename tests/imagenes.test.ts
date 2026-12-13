import { describe, expect, it } from "@jest/globals";
import {
  LIMITES_IMAGEN,
  PESO_MAXIMO_ENTRADA,
  PESO_MAXIMO_SERVIDOR,
  nombreWebp,
  pesoLegible,
} from "../src/lib/imagenes";

describe("límites de imágenes", () => {
  it("reduce los avatares a 400 px y las portadas a 1600 px", () => {
    expect(LIMITES_IMAGEN.avatar.ancho).toBe(400);
    expect(LIMITES_IMAGEN.negocio.ancho).toBe(1600);
    expect(LIMITES_IMAGEN.producto.ancho).toBe(1200);
    expect(LIMITES_IMAGEN.evento.ancho).toBe(1200);
  });

  it("mantiene el límite del servidor en 2 MB", () => {
    expect(PESO_MAXIMO_SERVIDOR).toBe(2 * 1024 * 1024);
    expect(PESO_MAXIMO_ENTRADA).toBeGreaterThan(PESO_MAXIMO_SERVIDOR);
  });
});

describe("pesoLegible", () => {
  it("muestra KB por debajo de 1 MB y MB con coma por encima", () => {
    expect(pesoLegible(320 * 1024)).toBe("320 KB");
    expect(pesoLegible(1.4 * 1024 * 1024)).toBe("1,4 MB");
  });
});

describe("nombreWebp", () => {
  it("cambia la extensión a webp y limpia el nombre", () => {
    expect(nombreWebp("IMG_2024 foto.JPG")).toBe("IMG_2024-foto.webp");
    expect(nombreWebp("/tmp/captura.png")).toBe("captura.webp");
    expect(nombreWebp("")).toBe("foto.webp");
  });
});

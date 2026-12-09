import { describe, expect, it } from "@jest/globals";
import { PLANES } from "../src/data/planes";
import { CLAVES_PLAN } from "../src/types/plan";

describe("datos de los planes", () => {
  it("incluye todas las claves de plan una sola vez", () => {
    const claves = PLANES.map((plan) => plan.clave);
    expect(new Set(claves).size).toBe(claves.length);
    expect(claves.sort()).toEqual([...CLAVES_PLAN].sort());
  });

  it("tiene exactamente un plan destacado", () => {
    const destacados = PLANES.filter((plan) => plan.destacado);
    expect(destacados).toHaveLength(1);
    expect(destacados[0].clave).toBe("negocio-pro");
  });

  it("da una ruta válida a cada botón", () => {
    for (const plan of PLANES) {
      expect(plan.accion.ruta.startsWith("/")).toBe(true);
      expect(plan.accion.etiqueta.length).toBeGreaterThan(0);
    }
  });

  it("marca los planes gratuitos sin periodo de cobro", () => {
    const gratuitos = PLANES.filter(
      (plan) => plan.precioTexto === "Sin costo",
    );

    expect(gratuitos.length).toBeGreaterThan(0);

    for (const plan of gratuitos) {
      expect(plan.precio.monto).toBe(0);
      expect(plan.precio.periodo).toBeNull();
    }
  });

  it("da texto de precio a los planes que aún no tienen importe", () => {
    for (const plan of PLANES) {
      if (plan.precioTexto) {
        expect(plan.precioTexto.length).toBeGreaterThan(0);
      }
    }
  });

  it("solo los planes de empresario permiten publicar", () => {
    for (const plan of PLANES) {
      // 0 o null = no puede publicar; un número mayor que 0 = sí puede.
      const permitePublicar = Object.values(plan.limites).some(
        (limite) => limite !== null && limite > 0,
      );

      expect(permitePublicar).toBe(plan.publico === "empresario");
    }
  });

  it("no repite beneficios dentro de un mismo plan", () => {
    for (const plan of PLANES) {
      const textos = plan.beneficios.map((beneficio) => beneficio.texto);
      expect(new Set(textos).size).toBe(textos.length);
      expect(textos.length).toBeGreaterThan(2);
    }
  });
});

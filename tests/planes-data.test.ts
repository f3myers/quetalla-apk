import { describe, expect, it } from "@jest/globals";
import { PLANES } from "../src/data/planes";
import { PERIODOS_PAGO, type PeriodoPago } from "../src/types/plan";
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

  it("marca los planes gratuitos sin precios por periodo", () => {
    const gratuitos = PLANES.filter(
      (plan) => plan.precioTexto === "Sin costo",
    );

    expect(gratuitos.length).toBeGreaterThan(0);

    for (const plan of gratuitos) {
      expect(plan.precios).toBeUndefined();
      expect(plan.pago).not.toBe(true);
    }
  });

  it("ofrece mensual, semestral y anual en todos los planes de pago", () => {
    const pagos = PLANES.filter((plan) => plan.pago);

    expect(pagos.length).toBeGreaterThan(0);

    for (const plan of pagos) {
      for (const periodo of PERIODOS_PAGO) {
        expect(plan.precios?.[periodo]).toBeGreaterThan(0);
      }
    }
  });

  it("baja el precio por mes cuando el periodo es más largo", () => {
    const meses: Record<PeriodoPago, number> = {
      mensual: 1,
      semestral: 6,
      anual: 12,
    };

    for (const plan of PLANES.filter((plan) => plan.pago)) {
      const mensual = plan.precios?.mensual ?? 0;
      const semestral = plan.precios?.semestral ?? 0;
      const anual = plan.precios?.anual ?? 0;

      expect(semestral / meses.semestral).toBeLessThan(mensual);
      expect(anual / meses.anual).toBeLessThan(semestral / meses.semestral);
    }
  });

  it("da texto de precio a los planes que no tienen importes", () => {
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

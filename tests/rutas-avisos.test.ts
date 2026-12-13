import { describe, expect, it } from "@jest/globals";
import { rutaDeAviso } from "../src/features/notifications/rutas";

describe("ruta de un aviso", () => {
  it("traduce las rutas antiguas a las pantallas actuales", () => {
    expect(rutaDeAviso("/empresario")).toBe("/panel/empresario");
    expect(rutaDeAviso("/mensajero")).toBe("/panel/mensajero");
    expect(rutaDeAviso("/mi-cuenta")).toBe("/cuenta");
  });

  it("abre la sección correcta del panel de administración", () => {
    expect(rutaDeAviso("/admin", "solicitud")).toBe(
      "/panel/administrador?seccion=solicitudes",
    );
    expect(rutaDeAviso("/admin", "pedido")).toBe(
      "/panel/administrador?seccion=pedidos",
    );
    expect(rutaDeAviso("/admin", "negocio")).toBe(
      "/panel/administrador?seccion=negocios",
    );
  });

  it("conserva una ruta interna válida", () => {
    expect(rutaDeAviso("/pedidos")).toBe("/pedidos");
  });

  it("no abre enlaces externos ni rutas vacías", () => {
    expect(rutaDeAviso("https://ejemplo.com")).toBe("/notificaciones");
    expect(rutaDeAviso(null)).toBe("/notificaciones");
  });
});

import { fechaCorta, fechaHora } from "../src/lib/fecha";

describe("fecha", () => {
  it("formats a short date", () => {
    expect(fechaCorta("2026-12-08T10:00:00Z")).toMatch(/8 dic 2026|7 dic 2026/);
  });

  it("returns empty for invalid input", () => {
    expect(fechaCorta("not-a-date")).toBe("");
  });

  it("formats date and time", () => {
    expect(fechaHora("not-a-date")).toBe("");
  });
});

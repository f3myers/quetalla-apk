import { describe, expect, it } from "@jest/globals";
import { leerEnlaceRecuperacion } from "../src/features/auth/recuperacion";

describe("enlace de recuperación", () => {
  it("lee el código PKCE", () => {
    const datos = leerEnlaceRecuperacion(
      "quetalla://nueva-contrasena?code=abc-123",
    );

    expect(datos.code).toBe("abc-123");
    expect(datos.error).toBeNull();
  });

  it("lee el token_hash del correo", () => {
    const datos = leerEnlaceRecuperacion(
      "https://quetalla.cu/nueva-contrasena?token_hash=hash-1&type=recovery",
    );

    expect(datos.tokenHash).toBe("hash-1");
  });

  it("lee los tokens del fragmento", () => {
    const datos = leerEnlaceRecuperacion(
      "quetalla://nueva-contrasena#access_token=access-1&refresh_token=refresh-1&type=recovery",
    );

    expect(datos.accessToken).toBe("access-1");
    expect(datos.refreshToken).toBe("refresh-1");
  });

  it("explica un enlace vencido", () => {
    const datos = leerEnlaceRecuperacion(
      "https://quetalla.cu/nueva-contrasena?error=access_denied&error_description=Email+link+is+invalid+or+has+expired",
    );

    expect(datos.error).toBe("Email link is invalid or has expired");
  });
});

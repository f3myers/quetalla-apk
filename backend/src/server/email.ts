/**
 * Envío de correo transaccional por la API HTTP de Resend.
 *
 * Se usa `fetch` directo para que funcione igual en Node y en Workers, sin SDK.
 * Si falta configuración se registra un aviso y se sigue: un correo caído nunca
 * debe tumbar la creación de un pedido.
 */

const API = "https://api.resend.com/emails";

export type Correo = {
  para: string;
  asunto: string;
  texto: string;
  html: string;
};

export function correoConfigurado(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

/** Origen público de la app para los enlaces de seguimiento. */
export function baseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(
    /\/+$/,
    "",
  );
}

export async function enviarCorreo(correo: Correo): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const remitente = process.env.EMAIL_FROM;

  if (!apiKey || !remitente) {
    console.warn(`[correo] sin configurar; no se envía «${correo.asunto}»`);
    return false;
  }

  try {
    const respuesta = await fetch(API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: remitente,
        to: [correo.para],
        subject: correo.asunto,
        text: correo.texto,
        html: correo.html,
      }),
    });

    if (!respuesta.ok) {
      const detalle = (await respuesta.text()).slice(0, 300);
      console.error(`[correo] ${respuesta.status} al enviar «${correo.asunto}»: ${detalle}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[correo] error de red:", error);
    return false;
  }
}

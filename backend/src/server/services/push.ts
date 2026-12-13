import {
  eliminarTokensInvalidos,
  tokensDeUsuarios,
} from "@/server/repositories/push";

/**
 * Envío de notificaciones push con el servicio de Expo.
 *
 * Es «best effort»: un fallo de Expo nunca invalida la acción que originó
 * el aviso. Los tokens que Expo marca como inválidos se borran.
 */

const API_EXPO = "https://exp.host/--/api/v2/push/send";
const MAX_LOTE = 100;

type AvisoPush = {
  titulo: string;
  mensaje: string;
  url?: string | null;
};

type TicketExpo = {
  status?: "ok" | "error";
  message?: string;
  details?: { error?: string };
};

function mensajesPara(
  tokens: string[],
  aviso: AvisoPush,
): Record<string, unknown>[] {
  return tokens.map((token) => ({
    to: token,
    title: aviso.titulo.slice(0, 150),
    body: aviso.mensaje.slice(0, 500),
    sound: "default",
    channelId: "default",
    data: { url: aviso.url ?? "/notificaciones" },
  }));
}

/** Envía un aviso a todos los dispositivos de las cuentas indicadas. */
export async function enviarPushAUsuarios(
  usuarios: string[],
  aviso: AvisoPush,
): Promise<void> {
  if (usuarios.length === 0) return;

  const tokens = await tokensDeUsuarios(usuarios);

  if (tokens.length === 0) return;

  const invalidos: string[] = [];

  for (let inicio = 0; inicio < tokens.length; inicio += MAX_LOTE) {
    const lote = tokens.slice(inicio, inicio + MAX_LOTE);
    const cabeceras: Record<string, string> = {
      Accept: "application/json",
      "Accept-Encoding": "gzip, deflate",
      "Content-Type": "application/json",
    };

    if (process.env.EXPO_ACCESS_TOKEN) {
      cabeceras.Authorization = `Bearer ${process.env.EXPO_ACCESS_TOKEN}`;
    }

    try {
      const respuesta = await fetch(API_EXPO, {
        method: "POST",
        headers: cabeceras,
        body: JSON.stringify(mensajesPara(lote, aviso)),
      });

      if (!respuesta.ok) {
        const detalle = (await respuesta.text()).slice(0, 300);
        console.error(`[push] ${respuesta.status}: ${detalle}`);
        continue;
      }

      const cuerpo = (await respuesta.json()) as { data?: TicketExpo[] };
      const tickets = cuerpo.data;

      if (!Array.isArray(tickets)) continue;

      tickets.forEach((ticket, indice) => {
        if (
          ticket.status === "error" &&
          ticket.details?.error === "DeviceNotRegistered"
        ) {
          const token = lote[indice];
          if (token) invalidos.push(token);
        }
      });
    } catch (error) {
      console.error("[push] no se pudo enviar:", error);
    }
  }

  if (invalidos.length > 0) {
    await eliminarTokensInvalidos(invalidos);
  }
}

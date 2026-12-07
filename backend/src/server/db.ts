import type postgres from "postgres";
import { sql } from "@/server/database/client";

export type Tx = postgres.TransactionSql;

/**
 * Ejecuta un bloque en una transacción con el actor disponible para los
 * disparadores (`qt.actor_id`, `qt.actor_rol`, `qt.observacion`), que son
 * quienes escriben el historial y las notificaciones de la base.
 */
export async function conActor<T>(
  actorId: string,
  rol: "administrador" | "mensajero" | "comprador",
  ejecutar: (tx: Tx) => Promise<T>,
  observacion?: string | null,
): Promise<T> {
  const resultado = await sql.begin(async (tx) => {
    await tx`
      select set_config('qt.actor_id', ${actorId}, true),
             set_config('qt.actor_rol', ${rol}, true),
             set_config('qt.observacion', ${observacion ?? ""}, true)
    `;

    return ejecutar(tx);
  });

  return resultado as T;
}

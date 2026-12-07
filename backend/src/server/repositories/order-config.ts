import type postgres from "postgres";
import { sql } from "@/server/database/client";

/**
 * Ajustes de fiscalidad del pedido que define el administrador: porcentaje
 * del impuesto QueTalla y recargo por cada negocio adicional en el reparto.
 */
export type ConfiguracionPedido = {
  impuesto: number;
  recargoMultinegocio: number;
};

type Db = postgres.Sql | postgres.TransactionSql;

export async function leerConfiguracionPedido(
  db: Db = sql,
): Promise<ConfiguracionPedido> {
  const [fila] = await db<{ impuesto: number; recargo: number }[]>`
    select
      impuesto::float as impuesto,
      recargomultinegocio::float as recargo
    from configuracionpedido
    where idconfiguracionpedido = 1
    limit 1
  `;

  return {
    impuesto: fila?.impuesto ?? 5,
    recargoMultinegocio: fila?.recargo ?? 0,
  };
}

export async function guardarConfiguracionPedido(
  db: Db,
  datos: ConfiguracionPedido,
  actorId: string,
): Promise<void> {
  await db`
    insert into public.configuracionpedido (
      idconfiguracionpedido, impuesto, recargomultinegocio,
      actualizadoen, actualizadopor
    ) values (
      1, ${datos.impuesto}, ${datos.recargoMultinegocio}, now(), ${actorId}
    )
    on conflict (idconfiguracionpedido) do update
       set impuesto = excluded.impuesto,
           recargomultinegocio = excluded.recargomultinegocio,
           actualizadoen = now(),
           actualizadopor = excluded.actualizadopor
  `;
}

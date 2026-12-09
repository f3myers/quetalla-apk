import { sql } from "@/server/database/client";
import { ApiError } from "@/server/http";
import { leerPlanDeUsuario } from "@/server/services/subscriptions";
import type { ClavePlan } from "@/shared/types/plans";

/** Recursos que cada plan limita al publicar. */
export type RecursoPlan = "negocios" | "productos" | "empleos" | "eventos";

const ETIQUETAS: Record<RecursoPlan, [string, string]> = {
  negocios: ["negocio", "negocios"],
  productos: ["producto", "productos"],
  empleos: ["empleo", "empleos"],
  eventos: ["evento", "eventos"],
};

/**
 * Cuenta lo que el usuario ya tiene publicado.
 * - Negocios: todas sus fichas activas.
 * - Productos: los del negocio indicado.
 * - Empleos y eventos: los del mes en curso, en todos sus negocios.
 */
async function contarPublicado(
  usuarioId: string,
  recurso: RecursoPlan,
  negocioId?: string,
): Promise<number> {
  if (recurso === "negocios") {
    const [fila] = await sql<{ total: number }[]>`
      select count(*)::int as total
        from negocio
       where usuarioidusuario = ${usuarioId}
         and eliminadoen is null
    `;

    return fila?.total ?? 0;
  }

  if (recurso === "productos") {
    if (!negocioId) return 0;

    const [fila] = await sql<{ total: number }[]>`
      select count(*)::int as total
        from producto p
        join negocio n on n.idnegocio = p.negocioidnegocio
       where p.negocioidnegocio = ${negocioId}
         and n.usuarioidusuario = ${usuarioId}
         and n.eliminadoen is null
    `;

    return fila?.total ?? 0;
  }

  // Empleos y eventos comparten forma: negocio dueño y fecha de creación.
  const tabla = recurso === "empleos" ? "ofertaempleo" : "evento";

  const [fila] = await sql<{ total: number }[]>`
    select count(*)::int as total
      from ${sql(tabla)} x
      join negocio n on n.idnegocio = x.negocioidnegocio
     where n.usuarioidusuario = ${usuarioId}
       and n.eliminadoen is null
       and x.creadoen >= date_trunc('month', now())
  `;

  return fila?.total ?? 0;
}

function mensajeLimite(
  planNombre: string,
  recurso: RecursoPlan,
  limite: number,
): string {
  const [singular, plural] = ETIQUETAS[recurso];

  if (limite <= 0) {
    return `Tu plan ${planNombre} no permite publicar ${plural}. Elige un plan de pago para publicar.`;
  }

  if (limite === 1) {
    return `Tu plan ${planNombre} permite publicar 1 ${singular}. Cambia de plan para publicar más.`;
  }

  return `Tu plan ${planNombre} permite hasta ${limite} ${plural}. Cambia de plan para publicar más.`;
}

/**
 * Comprueba el límite del plan antes de crear una publicación.
 * Lanza 403 `limite_plan` con el tope y el plan en `extra`.
 */
export async function verificarLimitePlan(
  usuarioId: string,
  recurso: RecursoPlan,
  negocioId?: string,
): Promise<void> {
  const { plan } = await leerPlanDeUsuario(usuarioId);
  const limite = plan.limites[recurso];

  // `null` significa sin límite.
  if (limite === null) return;

  const total = await contarPublicado(usuarioId, recurso, negocioId);

  if (total >= limite) {
    const etiqueta = ETIQUETAS[recurso][1];

    throw new ApiError(
      403,
      "limite_plan",
      mensajeLimite(plan.nombre, recurso, limite),
      {
        recurso,
        limite,
        publicado: total,
        plan: plan.clave as ClavePlan,
      },
    );
  }
}

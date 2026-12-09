import { consultaConReintento, sql } from "@/server/database/client";
import { conActor } from "@/server/db";
import { ApiError } from "@/server/http";
import { notificar } from "@/server/repositories/accounts";
import {
  actualizarEstadosPorFecha,
  buscarSuscripcionVigente,
  cancelarSuscripcionVigente,
  crearSuscripcion,
  listarSuscripcionesAdmin,
} from "@/server/repositories/subscriptions";
import {
  esClavePlan,
  PLANES_SUSCRIPCION,
} from "@/shared/types/plans";
import type { ClavePlan, Suscripcion } from "@/shared/types/plans";
import type { UsuarioSesion } from "@/shared/types/roles";

/** Suma meses conservando el día; el 31 pasa al último día del mes. */
function sumarMeses(base: Date, meses: number): Date {
  const fecha = new Date(base.getTime());
  const dia = fecha.getUTCDate();

  fecha.setUTCDate(1);
  fecha.setUTCMonth(fecha.getUTCMonth() + meses);

  const ultimoDia = new Date(
    Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth() + 1, 0),
  ).getUTCDate();

  fecha.setUTCDate(Math.min(dia, ultimoDia));

  return fecha;
}

function leerVencimientoManual(valor: unknown, desde: Date): Date | null {
  if (valor === undefined || valor === null || valor === "") return null;

  const fecha = new Date(String(valor));

  if (Number.isNaN(fecha.getTime())) {
    throw new ApiError(
      400,
      "vence_invalido",
      "La fecha de vencimiento no es válida.",
    );
  }

  if (fecha.getTime() <= desde.getTime()) {
    throw new ApiError(
      400,
      "vence_invalido",
      "La fecha de vencimiento debe ser posterior a hoy.",
    );
  }

  return fecha;
}

export async function cargarSuscripcionesAdmin() {
  await actualizarEstadosPorFecha();

  const suscripciones = await consultaConReintento(listarSuscripcionesAdmin);

  return {
    planes: Object.values(PLANES_SUSCRIPCION),
    suscripciones,
  };
}

/**
 * Asigna un plan a una cuenta. Si ya tenía otro vigente, se cancela y queda
 * en el historial. El plan nuevo entra como `activa` y calcula su vencimiento
 * según la duración del catálogo, salvo que administración indique una fecha.
 */
export async function asignarPlan(
  actor: UsuarioSesion,
  datos: {
    usuarioId: string;
    planClave: string;
    venceEn?: unknown;
    notas?: string;
  },
): Promise<Suscripcion> {
  const usuarioId = (datos.usuarioId ?? "").trim();
  const planClave = (datos.planClave ?? "").trim();

  if (!usuarioId) {
    throw new ApiError(400, "datos_invalidos", "Falta la cuenta a la que asignar el plan.");
  }

  if (!esClavePlan(planClave)) {
    throw new ApiError(400, "plan_invalido", "Ese plan no existe.");
  }

  const [cuenta] = await sql<
    { idusuario: string; nombre: string; activo: boolean }[]
  >`
    select idusuario, nombre, activo from usuario
     where idusuario = ${usuarioId}
     limit 1
  `;

  if (!cuenta) {
    throw new ApiError(404, "usuario_no_encontrado", "Esa cuenta no existe.");
  }

  if (!cuenta.activo) {
    throw new ApiError(
      409,
      "cuenta_inactiva",
      "Reactiva la cuenta antes de asignarle un plan.",
    );
  }

  const plan = PLANES_SUSCRIPCION[planClave as ClavePlan];

  if (plan.rolRequerido) {
    const [rol] = await sql<{ usuarioidusuario: string }[]>`
      select ur.usuarioidusuario
        from usuariorol ur
        join rol r on r.idrol = ur.rolidrol
       where ur.usuarioidusuario = ${usuarioId}
         and r.clave = ${plan.rolRequerido}
         and ur.estado = 'activo'
       limit 1
    `;

    if (!rol) {
      throw new ApiError(
        409,
        "rol_requerido",
        `Esa cuenta necesita el rol de ${plan.rolRequerido} activo para este plan.`,
      );
    }
  }

  const iniciaEn = new Date();
  const venceEn =
    leerVencimientoManual(datos.venceEn, iniciaEn) ??
    (plan.duracionMeses === null
      ? null
      : sumarMeses(iniciaEn, plan.duracionMeses));
  const notas = (datos.notas ?? "").trim().slice(0, 255) || null;

  let suscripcion: Suscripcion;

  try {
    suscripcion = await conActor(actor.id, "administrador", async (tx) => {
      await cancelarSuscripcionVigente(tx, usuarioId, "Cambio de plan");

      return crearSuscripcion(tx, {
        usuarioId,
        planClave: plan.clave,
        precio: plan.precio,
        moneda: plan.moneda,
        iniciaEn,
        venceEn,
        asignadaPor: actor.id,
        notas,
      });
    });
  } catch (error) {
    // Dos administradores a la vez: el índice único deja una sola vigente.
    if ((error as { code?: string } | null)?.code === "23505") {
      throw new ApiError(
        409,
        "plan_en_curso",
        "Otra persona está asignando un plan a esa cuenta. Vuelve a intentarlo.",
      );
    }

    throw error;
  }

  const vencimiento = venceEn
    ? ` Vence el ${venceEn.toLocaleDateString("es-CU")}.`
    : " No tiene fecha de vencimiento.";

  await notificar(sql, [usuarioId], {
    titulo: `Tu plan ${plan.nombre} está activo`,
    mensaje: `Un administrador te asignó el plan ${plan.nombre}.${vencimiento}`,
    tipo: "cuenta",
    url: "/planes",
  });

  return suscripcion;
}

export type MiPlan = {
  suscripcionId: string | null;
  plan: {
    clave: ClavePlan;
    nombre: string;
    pago: boolean;
    precio: number;
    moneda: string;
    limites: (typeof PLANES_SUSCRIPCION)[ClavePlan]["limites"];
  };
  estado: string;
  iniciaEn: string | null;
  venceEn: string | null;
  /** `true` si conserva el plan por haber publicado antes de los planes. */
  heredado: boolean;
};

/**
 * Plan efectivo de una cuenta. Si no hay suscripción, o la que había venció
 * o se canceló, devuelve el plan Gratis. Nunca queda más de un plan vigente.
 */
export async function leerPlanDeUsuario(usuarioId: string): Promise<MiPlan> {
  await actualizarEstadosPorFecha();

  const suscripcion = await buscarSuscripcionVigente(usuarioId);

  /**
   * Empresario anterior a los planes: si ya tiene un negocio publicado y no
   * tiene suscripción, conserva los límites de Negocio sin pagar. Así no se
   * queda sin poder publicar. No aplica a cuentas nuevas sin negocios.
   */
  if (!suscripcion) {
    const [legado] = await sql<
      { empresario: boolean; negocios: number }[]
    >`
      select
        exists (
          select 1
            from usuariorol ur
            join rol r on r.idrol = ur.rolidrol
           where ur.usuarioidusuario = ${usuarioId}
             and r.clave = 'empresario'
             and ur.estado = 'activo'
        ) as empresario,
        (
          select count(*) from negocio
           where usuarioidusuario = ${usuarioId}
             and eliminadoen is null
        )::int as negocios
    `;

    if (legado?.empresario && legado.negocios > 0) {
      const plan = PLANES_SUSCRIPCION.negocio;

      return {
        suscripcionId: null,
        plan: {
          clave: plan.clave,
          nombre: plan.nombre,
          pago: false,
          precio: 0,
          moneda: plan.moneda,
          limites: plan.limites,
        },
        estado: "activa",
        iniciaEn: null,
        venceEn: null,
        heredado: true,
      };
    }
  }

  const plan = suscripcion
    ? PLANES_SUSCRIPCION[suscripcion.planClave]
    : PLANES_SUSCRIPCION.comprador;

  return {
    suscripcionId: suscripcion?.id ?? null,
    plan: {
      clave: plan.clave,
      nombre: plan.nombre,
      pago: plan.pago,
      precio: plan.precio,
      moneda: plan.moneda,
      limites: plan.limites,
    },
    estado: suscripcion?.estado ?? "activa",
    iniciaEn: suscripcion?.iniciaEn ?? null,
    venceEn: suscripcion?.venceEn ?? null,
    heredado: false,
  };
}

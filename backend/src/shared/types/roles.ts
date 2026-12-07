/** Roles reales de la plataforma. `cliente` no existe: comprar no requiere rol. */
export const ROLES = ["empresario", "mensajero", "administrador"] as const;

export type RolClave = (typeof ROLES)[number];

export type RolEstado = "pendiente" | "activo" | "rechazado" | "suspendido";

/** Roles que una persona puede elegir por sí misma en /completar-perfil. */
export const ROLES_SOLICITABLES = ["empresario", "mensajero"] as const;

export type RolSolicitable = (typeof ROLES_SOLICITABLES)[number];

export type MunicipioSesion = {
  id: string;
  nombre: string;
  slug: string;
  provincia: {
    nombre: string;
    slug: string;
  };
};

export type UsuarioSesion = {
  id: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  avatar: string | null;
  municipio: MunicipioSesion | null;
  perfilCompleto: boolean;
  activo: boolean;
  /** Estado de cada rol asignado. Si falta la clave, el rol no existe. */
  roles: Partial<Record<RolClave, RolEstado>>;
};

export type SolicitudRol = {
  usuarioId: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  estado: RolEstado;
  solicitadoEn: string | null;
  resueltoEn: string | null;
  otorgadoPor: string | null;
  motivoRechazo: string | null;
};

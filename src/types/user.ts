/** Espejo de `src/shared/types/roles.ts` de la web. */

export const ROLES = ["empresario", "mensajero", "administrador"] as const;

export type RolClave = (typeof ROLES)[number];

export type RolEstado = "pendiente" | "activo" | "rechazado" | "suspendido";

export type RolSolicitable = "empresario" | "mensajero";

export const ETIQUETAS_ROL: Record<RolClave, string> = {
  empresario: "Empresario",
  mensajero: "Mensajero",
  administrador: "Administrador",
};

export const ETIQUETAS_ESTADO_ROL: Record<RolEstado, string> = {
  pendiente: "Pendiente",
  activo: "Activo",
  rechazado: "Rechazado",
  suspendido: "Suspendido",
};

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
  roles: Partial<Record<RolClave, RolEstado>>;
};

export type MunicipioOpcion = {
  id: string;
  nombre: string;
  provincia: string;
  repartoActivo: boolean;
  tarifa: number;
};
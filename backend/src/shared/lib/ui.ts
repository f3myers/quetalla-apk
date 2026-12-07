/**
 * Superficies compartidas del inicio. Un único radio, anillo y sombra para que
 * las tarjetas y los paneles de todas las secciones no diverjan.
 */

/** Tarjeta base: superficie blanca sobre el fondo claro. */
export const TARJETA =
  "rounded-[20px] bg-white ring-1 ring-slate-100 shadow-[0_10px_26px_-20px_rgba(42,21,96,0.55)]";

/**
 * Tarjeta de negocio: la misma superficie dentro y fuera del panel, para que la
 * ficha se vea igual en Explorar y en «Mis negocios».
 */
export const TARJETA_NEGOCIO =
  "rounded-2xl bg-white p-2 ring-1 ring-slate-100 shadow-[0_4px_14px_rgba(15,23,42,0.06)]";

/** Tarjeta clicable: la base y la elevación al pasar el ratón. */
export const TARJETA_INTERACTIVA = `${TARJETA} transition-all duration-300 hover:-translate-y-0.5 hover:ring-brand-100 hover:shadow-[0_18px_34px_-20px_rgba(42,21,96,0.6)]`;

/** Panel oscuro de marca (invitación, alta de negocio). */
export const PANEL_MARCA =
  "text-white rounded-[22px] shadow-[0_18px_40px_-24px_rgba(42,21,96,0.9)]";

/** Botón redondo de favorito, superpuesto a la foto de una tarjeta. */
export const BOTON_FAVORITO =
  "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-md transition-all duration-200 active:scale-90";

/** Botón circular translúcido sobre la foto del hero. */
export const BOTON_CRISTAL =
  "flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-inset ring-white/15 backdrop-blur-md transition-colors hover:bg-white/20 active:scale-95";

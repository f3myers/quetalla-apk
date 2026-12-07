/** Destino interno tras entrar: solo rutas de la app, nunca URLs externas. */
export function destinoSeguro(valor?: string | string[] | null): string {
  const ruta = Array.isArray(valor) ? valor[0] : valor;

  if (!ruta || !ruta.startsWith("/") || ruta.startsWith("//")) {
    return "/cuenta";
  }

  return ruta;
}
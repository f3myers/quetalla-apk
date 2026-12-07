import { useMemo } from "react";
import {
  getCategoriasPrincipales,
  getCatalogoProductos,
  getCatalogoServicios,
  getEmpleos,
  getEventos,
  getNegocios,
} from "@/services/catalogo";
import { useRemote } from "@/services/useRemote";

export function useHomeData() {
  const categorias = useRemote((signal) => getCategoriasPrincipales(signal), []);
  const negociosRemotos = useRemote((signal) => getNegocios({ limit: 12, signal }), []);
  const productosRemotos = useRemote(
    (signal) => getCatalogoProductos({ limit: 16, signal }),
    [],
  );
  const serviciosRemotos = useRemote(
    (signal) => getCatalogoServicios({ limit: 12, signal }),
    [],
  );
  const eventosRemotos = useRemote((signal) => getEventos(signal), []);
  const empleosRemotos = useRemote((signal) => getEmpleos(signal), []);

  const negocios = useMemo(
    () =>
      [...(negociosRemotos.datos ?? [])].sort(
        (a, b) =>
          Number(b.destacado) - Number(a.destacado) ||
          b.valoracionPromedio - a.valoracionPromedio,
      ),
    [negociosRemotos.datos],
  );
  const productos = (productosRemotos.datos ?? []).slice(0, 8);
  const servicios = (serviciosRemotos.datos ?? []).slice(0, 8).map((servicio) => ({
    ...servicio,
    descripcion: servicio.descripcion ?? "",
    precio: servicio.precio ?? 0,
    duracionMinutos: servicio.duracionMinutos ?? 0,
    descuento: servicio.descuento ?? undefined,
  }));
  const eventos = (eventosRemotos.datos ?? []).slice(0, 5);
  const empleos = (empleosRemotos.datos ?? []).slice(0, 3);
  const recursos = [
    categorias,
    negociosRemotos,
    productosRemotos,
    serviciosRemotos,
    eventosRemotos,
    empleosRemotos,
  ];

  return {
    categorias,
    negocios: { ...negociosRemotos, datos: negocios },
    productos: { ...productosRemotos, datos: productos },
    servicios: { ...serviciosRemotos, datos: servicios },
    eventos: { ...eventosRemotos, datos: eventos },
    empleos: { ...empleosRemotos, datos: empleos },
    refrescando: recursos.some((recurso) => recurso.cargando && recurso.datos !== null),
    recargar: () => recursos.forEach((recurso) => recurso.recargar()),
  };
}

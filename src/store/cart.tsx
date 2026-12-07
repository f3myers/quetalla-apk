import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ItemCarrito = {
  slug: string;
  nombre: string;
  precio: number;
  moneda: string;
  imagen: string;
  negocio: string;
  negocioSlug: string;
  cantidad: number;
};

export type ProductoParaCarrito = Omit<ItemCarrito, "cantidad">;

/** Misma clave que la web: el carrito guarda la misma forma de datos. */
const CLAVE = "quetalla:carrito";

type CarritoContexto = {
  items: ItemCarrito[];
  unidades: number;
  total: number;
  cargando: boolean;
  agregar: (producto: ProductoParaCarrito) => void;
  quitar: (slug: string) => void;
  cambiarCantidad: (slug: string, cantidad: number) => void;
  cantidadDe: (slug: string) => number;
  vaciar: () => void;
};

const CarritoContext = createContext<CarritoContexto | null>(null);

function esItem(valor: unknown): valor is ItemCarrito {
  if (!valor || typeof valor !== "object") return false;
  const item = valor as Partial<ItemCarrito>;

  return typeof item.slug === "string" && typeof item.cantidad === "number";
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;

    void AsyncStorage.getItem(CLAVE)
      .then((bruto) => {
        if (!activo || !bruto) return;
        const datos: unknown = JSON.parse(bruto);
        if (Array.isArray(datos)) setItems(datos.filter(esItem));
      })
      .catch(() => undefined)
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const persistir = useCallback((siguiente: ItemCarrito[]) => {
    setItems(siguiente);
    void AsyncStorage.setItem(CLAVE, JSON.stringify(siguiente)).catch(
      () => undefined,
    );
  }, []);

  const agregar = useCallback(
    (producto: ProductoParaCarrito) => {
      setItems((actuales) => {
        const existente = actuales.find((item) => item.slug === producto.slug);
        const siguiente = existente
          ? actuales.map((item) =>
              item.slug === producto.slug
                ? { ...item, cantidad: item.cantidad + 1 }
                : item,
            )
          : [...actuales, { ...producto, cantidad: 1 }];

        void AsyncStorage.setItem(CLAVE, JSON.stringify(siguiente)).catch(
          () => undefined,
        );

        return siguiente;
      });
    },
    [],
  );

  const quitar = useCallback(
    (slug: string) => {
      setItems((actuales) => {
        const siguiente = actuales.filter((item) => item.slug !== slug);
        void AsyncStorage.setItem(CLAVE, JSON.stringify(siguiente)).catch(
          () => undefined,
        );
        return siguiente;
      });
    },
    [],
  );

  const cambiarCantidad = useCallback(
    (slug: string, cantidad: number) => {
      setItems((actuales) => {
        const siguiente =
          !Number.isFinite(cantidad) || cantidad < 1
            ? actuales.filter((item) => item.slug !== slug)
            : actuales.map((item) =>
                item.slug === slug
                  ? { ...item, cantidad: Math.floor(cantidad) }
                  : item,
              );

        void AsyncStorage.setItem(CLAVE, JSON.stringify(siguiente)).catch(
          () => undefined,
        );

        return siguiente;
      });
    },
    [],
  );

  const vaciar = useCallback(() => {
    persistir([]);
  }, [persistir]);

  const valor = useMemo<CarritoContexto>(() => {
    const unidades = items.reduce((suma, item) => suma + item.cantidad, 0);
    const total = items.reduce(
      (suma, item) => suma + item.precio * item.cantidad,
      0,
    );

    return {
      items,
      unidades,
      total,
      cargando,
      agregar,
      quitar,
      cambiarCantidad,
      cantidadDe: (slug) => items.find((item) => item.slug === slug)?.cantidad ?? 0,
      vaciar,
    };
  }, [items, cargando, agregar, quitar, cambiarCantidad, vaciar]);

  return (
    <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
  );
}

export function useCarrito(): CarritoContexto {
  const contexto = useContext(CarritoContext);

  if (!contexto) {
    throw new Error("useCarrito debe usarse dentro de <CartProvider>.");
  }

  return contexto;
}

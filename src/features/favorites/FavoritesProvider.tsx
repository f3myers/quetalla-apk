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

export type TipoFavorito = "negocio" | "producto";

export type Favorito = {
  tipo: TipoFavorito;
  slug: string;
  nombre: string;
  imagen: string | null;
  /** Línea secundaria: negocio del producto o municipio del negocio. */
  detalle?: string;
  /** Pantalla a la que lleva el favorito. */
  ruta?: string;
};

const CLAVE = "quetalla:favoritos";

type FavoritosContexto = {
  favoritos: Favorito[];
  esFavorito: (tipo: TipoFavorito, slug: string) => boolean;
  alternar: (favorito: Favorito) => void;
  quitar: (tipo: TipoFavorito, slug: string) => void;
  cargando: boolean;
};

const FavoritosContext = createContext<FavoritosContexto | null>(null);

function esFavoritoValido(valor: unknown): valor is Favorito {
  if (!valor || typeof valor !== "object") return false;
  const f = valor as Partial<Favorito>;

  return (
    (f.tipo === "negocio" || f.tipo === "producto") &&
    typeof f.slug === "string" &&
    typeof f.nombre === "string"
  );
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;

    void AsyncStorage.getItem(CLAVE)
      .then((bruto) => {
        if (!activo || !bruto) return;
        const datos: unknown = JSON.parse(bruto);
        if (Array.isArray(datos)) {
          setFavoritos(datos.filter(esFavoritoValido));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const guardar = useCallback((siguiente: Favorito[]) => {
    setFavoritos(siguiente);
    void AsyncStorage.setItem(CLAVE, JSON.stringify(siguiente)).catch(
      () => undefined,
    );
  }, []);

  const valor = useMemo<FavoritosContexto>(() => {
    const contiene = (tipo: TipoFavorito, slug: string) =>
      favoritos.some((f) => f.tipo === tipo && f.slug === slug);

    return {
      favoritos,
      cargando,
      esFavorito: contiene,
      alternar: (favorito) =>
        guardar(
          contiene(favorito.tipo, favorito.slug)
            ? favoritos.filter(
                (f) =>
                  !(f.tipo === favorito.tipo && f.slug === favorito.slug),
              )
            : [favorito, ...favoritos],
        ),
      quitar: (tipo, slug) =>
        guardar(
          favoritos.filter((f) => !(f.tipo === tipo && f.slug === slug)),
        ),
    };
  }, [favoritos, cargando, guardar]);

  return (
    <FavoritosContext.Provider value={valor}>
      {children}
    </FavoritosContext.Provider>
  );
}

export function useFavoritos(): FavoritosContexto {
  const contexto = useContext(FavoritosContext);

  if (!contexto) {
    throw new Error(
      "useFavoritos debe usarse dentro de <FavoritesProvider>.",
    );
  }

  return contexto;
}

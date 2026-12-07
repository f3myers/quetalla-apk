import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useSesion } from "@/features/auth/SessionProvider";
import {
  alternarFavoritoRemoto,
  cargarFavoritos,
} from "@/features/favorites/api";
import {
  getCatalogoProductos,
  getNegocios,
} from "@/services/catalogo";
import type { Negocio } from "@/types/business";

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
  /** Hay cuenta: los cambios también se guardan en el servidor. */
  sincronizado: boolean;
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

function desdeNegocio(negocio: Negocio): Favorito {
  const imagen =
    negocio.imagenes.find((item) => item.tipo === "portada")?.url ??
    negocio.imagenes.find((item) => item.tipo === "logo")?.url ??
    negocio.imagenes[0]?.url ??
    null;

  return {
    tipo: "negocio",
    slug: negocio.slug,
    nombre: negocio.nombre,
    imagen,
    detalle: [negocio.categorias[0]?.nombre, negocio.municipio.nombre]
      .filter(Boolean)
      .join(" · "),
    ruta: `/negocio/${negocio.slug}`,
  };
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { token, usuario } = useSesion();
  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [cargando, setCargando] = useState(true);
  const favoritosRef = useRef<Favorito[]>([]);

  useEffect(() => {
    favoritosRef.current = favoritos;
  }, [favoritos]);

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

  // Los favoritos guardados en la web se suman a los del dispositivo. Solo se
  // añaden: quitar en otro sitio no debe borrar lo que hay aquí.
  useEffect(() => {
    if (!token || !usuario) return;

    let activo = true;
    const control = new AbortController();

    void (async () => {
      try {
        const [remotos, negocios, productos] = await Promise.all([
          cargarFavoritos(token, control.signal),
          getNegocios({ limit: 120, signal: control.signal }),
          getCatalogoProductos({ limit: 120, signal: control.signal }),
        ]);

        if (!activo) return;

        const actuales = favoritosRef.current;
        const existentes = new Set(
          actuales.map((favorito) => `${favorito.tipo}:${favorito.slug}`),
        );
        const nuevos: Favorito[] = [];

        remotos.negocios.forEach((slug) => {
          if (existentes.has(`negocio:${slug}`)) return;
          const negocio = negocios.find((item) => item.slug === slug);
          if (negocio) {
            nuevos.push(desdeNegocio(negocio));
            existentes.add(`negocio:${slug}`);
          }
        });

        remotos.productos.forEach((slug) => {
          if (existentes.has(`producto:${slug}`)) return;
          const producto = productos.find((item) => item.slug === slug);
          if (producto) {
            nuevos.push({
              tipo: "producto",
              slug: producto.slug,
              nombre: producto.nombre,
              imagen: producto.imagen,
              detalle: `${producto.negocio} · ${producto.categoria}`,
              ruta: `/negocio/${producto.negocioSlug}`,
            });
            existentes.add(`producto:${slug}`);
          }
        });

        if (nuevos.length > 0) {
          guardar([...actuales, ...nuevos]);
        }
      } catch {
        // Sin red o sin sesión válida: los favoritos locales siguen valiendo.
      }
    })();

    return () => {
      activo = false;
      control.abort();
    };
  }, [token, usuario, guardar]);

  const valor = useMemo<FavoritosContexto>(() => {
    const contiene = (tipo: TipoFavorito, slug: string) =>
      favoritos.some((f) => f.tipo === tipo && f.slug === slug);

    return {
      favoritos,
      cargando,
      sincronizado: Boolean(token),
      esFavorito: contiene,
      alternar: (favorito) => {
        const yaEstaba = contiene(favorito.tipo, favorito.slug);

        guardar(
          yaEstaba
            ? favoritos.filter(
                (f) =>
                  !(f.tipo === favorito.tipo && f.slug === favorito.slug),
              )
            : [favorito, ...favoritos],
        );

        if (token) {
          void alternarFavoritoRemoto(
            token,
            favorito.tipo,
            favorito.slug,
          ).catch(() => undefined);
        }
      },
      quitar: (tipo, slug) => {
        guardar(
          favoritos.filter((f) => !(f.tipo === tipo && f.slug === slug)),
        );

        if (token) {
          void alternarFavoritoRemoto(token, tipo, slug).catch(
            () => undefined,
          );
        }
      },
    };
  }, [favoritos, cargando, token, guardar]);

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
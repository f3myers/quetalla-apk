import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/services/api";

type Estado<T> = {
  datos: T | null;
  cargando: boolean;
  error: string | null;
};

/** Petición con cancelación al desmontar, estado de carga y reintento. */
export function useRemote<T>(
  cargar: (signal: AbortSignal) => Promise<T>,
  deps: React.DependencyList,
) {
  const [estado, setEstado] = useState<Estado<T>>({
    datos: null,
    cargando: true,
    error: null,
  });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    let activo = true;

    setEstado((actual) => ({ ...actual, cargando: true, error: null }));

    cargar(control.signal)
      .then((datos) => {
        if (activo) setEstado({ datos, cargando: false, error: null });
      })
      .catch((error: unknown) => {
        if (!activo || control.signal.aborted) return;

        setEstado({
          datos: null,
          cargando: false,
          error:
            error instanceof ApiError
              ? error.message
              : "No pudimos cargar los datos.",
        });
      });

    return () => {
      activo = false;
      control.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, intento]);

  const recargar = useCallback(() => setIntento((n) => n + 1), []);

  return { ...estado, recargar };
}

import { StyleSheet, View } from "react-native";
import BusinessCard from "@/components/business/BusinessCard";
import EventCard from "@/components/business/EventCard";
import JobCard from "@/components/business/JobCard";
import ProductCard from "@/components/business/ProductCard";
import ServiceCard from "@/components/business/ServiceCard";
import { EmptyState } from "@/components/ui/States";
import type { EventItem } from "@/data/events";
import type { EmpleoMock } from "@/data/jobs";
import type { ServicioMock } from "@/data/services";
import type { ProductoCatalogo } from "@/services/catalogo";
import type { Negocio } from "@/types/business";
import type { TabExplorar } from "./ExploreHero";

/**
 * Listado de la pestaña activa. Cada tipo tiene su tarjeta y su rejilla o
 * lista; vacío se resuelve con el estado compartido `EmptyState`.
 */
export default function ExploreResults({
  tab,
  productos,
  negocios,
  servicios,
  empleos,
  eventos,
  ancho,
  onProducto,
  onEmpleo,
  onEvento,
}: {
  tab: TabExplorar;
  productos: ProductoCatalogo[];
  negocios: Negocio[];
  servicios: ServicioMock[];
  empleos: EmpleoMock[];
  eventos: EventItem[];
  ancho: number;
  onProducto: (producto: ProductoCatalogo) => void;
  onEmpleo: (indice: number) => void;
  onEvento: (indice: number) => void;
}) {
  if (tab === "producto") {
    if (productos.length === 0) return <EmptyState />;

    return (
      <View style={styles.grid}>
        {productos.map((producto) => (
          <ProductCard
            key={producto.id}
            producto={producto}
            ancho={ancho}
            onPress={() => onProducto(producto)}
          />
        ))}
      </View>
    );
  }

  if (tab === "negocio") {
    if (negocios.length === 0) return <EmptyState />;

    return (
      <View style={styles.lista}>
        {negocios.map((negocio) => (
          <BusinessCard key={negocio.slug} negocio={negocio} />
        ))}
      </View>
    );
  }

  if (tab === "servicio") {
    if (servicios.length === 0) return <EmptyState />;

    return (
      <View style={styles.grid}>
        {servicios.map((servicio) => (
          <ServiceCard key={servicio.id} servicio={servicio} ancho={ancho} />
        ))}
      </View>
    );
  }

  if (tab === "empleo") {
    if (empleos.length === 0) return <EmptyState />;

    return (
      <View style={styles.lista}>
        {empleos.map((empleo, indice) => (
          <JobCard
            key={empleo.id}
            empleo={empleo}
            onPress={() => onEmpleo(indice)}
          />
        ))}
      </View>
    );
  }

  if (eventos.length === 0) return <EmptyState />;

  return (
    <View style={styles.grid}>
      {eventos.map((evento, indice) => (
        <EventCard
          key={evento.id ?? indice}
          evento={evento}
          ancho={ancho}
          onPress={() => onEvento(indice)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 4 },
  lista: { gap: 10, marginTop: 4 },
});

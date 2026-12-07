import type postgres from "postgres";
import { sql } from "@/server/database/client";

type Db = postgres.Sql | postgres.TransactionSql;

export type MunicipioOpcion = {
  id: string;
  nombre: string;
  provincia: string;
  repartoActivo: boolean;
  tarifa: number;
};

export async function listarMunicipios(): Promise<MunicipioOpcion[]> {
  const rows = await sql<{
    idmunicipio: string;
    nombre: string;
    provincia: string;
    mensajeriaactiva: boolean;
    tarifareparto: number;
  }[]>`
    select
      m.idmunicipio, m.nombre, pr.nombreprovincia as provincia,
      m.mensajeriaactiva, m.tarifareparto::float as tarifareparto
    from municipio m
    join provincia pr on pr.idprovincia = m.provinciaidprovincia
    order by pr.nombreprovincia, m.nombre
    limit 300
  `;

  return rows.map((row) => ({
    id: row.idmunicipio,
    nombre: row.nombre,
    provincia: row.provincia,
    repartoActivo: row.mensajeriaactiva,
    tarifa: row.tarifareparto,
  }));
}

/** Comprueba que el municipio existe (alta o cambio de perfil). */
export async function municipioExiste(
  db: Db,
  municipioId: string,
): Promise<boolean> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(municipioId)) {
    return false;
  }

  const rows = await db<{ id: string }[]>`
    select idmunicipio as id
      from municipio
     where idmunicipio = ${municipioId}
     limit 1
  `;

  return rows.length > 0;
}

export type CategoriaProductoOpcion = { id: string; nombre: string };

export async function listarCategoriasProducto(): Promise<CategoriaProductoOpcion[]> {
  const rows = await sql<{ idcategoriaproducto: string; nombrecategoriaproducto: string }[]>`
    select idcategoriaproducto, nombrecategoriaproducto
      from categoriaproducto
     order by orden, nombrecategoriaproducto
     limit 300
  `;

  return rows.map((row) => ({
    id: row.idcategoriaproducto,
    nombre: row.nombrecategoriaproducto,
  }));
}

export type CategoriaServicioOpcion = {
  id: string;
  nombre: string;
  grupo: string | null;
};

export async function listarCategoriasServicio(): Promise<CategoriaServicioOpcion[]> {
  const rows = await sql<{
    idcategoriaservicio: string;
    nombrecategoriaservicio: string;
    grupo: string | null;
  }[]>`
    select idcategoriaservicio, nombrecategoriaservicio, grupo
      from categoriaservicio
     order by grupo nulls last, orden, nombrecategoriaservicio
     limit 300
  `;

  return rows.map((row) => ({
    id: row.idcategoriaservicio,
    nombre: row.nombrecategoriaservicio,
    grupo: row.grupo,
  }));
}

export type MonedaOpcion = { id: string; codigo: string; nombre: string };

export async function listarMonedas(): Promise<MonedaOpcion[]> {
  const rows = await sql<{ idmoneda: string; codigo: string; nombre: string }[]>`
    select idmoneda, codigo, nombre
      from moneda
     where activo = true
     order by codigo
     limit 50
  `;

  return rows.map((row) => ({
    id: row.idmoneda,
    codigo: row.codigo,
    nombre: row.nombre,
  }));
}

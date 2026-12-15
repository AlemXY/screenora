import { CONFIG } from "../config";
import type { Producto, RespuestaProducto, RespuestaProductos } from "../types/Producto";

const API_URL = CONFIG.API_URL + CONFIG.ENDPOINTS.PRODUCTOS;

export type ParametrosProductos = {
  categoria?: string;
  page: number;
  limit: number;
  search: string;
  sortBy: "titulo" | "año" | "puntuacion" | "createdAt";
  order: "asc" | "desc";
};

const comprobarRespuesta = async (respuesta: Response): Promise<void> => {
  if (respuesta.ok) return;

  const datos: unknown = await respuesta.json().catch(() => null);
  if (
    typeof datos === "object" &&
    datos !== null &&
    "error" in datos &&
    typeof datos.error === "string"
  ) {
    throw new Error(datos.error);
  }

  throw new Error(`Error del servidor (${respuesta.status})`);
};

export const fetchProductos = async (
  parametros: ParametrosProductos,
  signal?: AbortSignal,
): Promise<RespuestaProductos> => {
  const url = new URL(API_URL);
  url.searchParams.set("page", String(parametros.page));
  url.searchParams.set("limit", String(parametros.limit));
  url.searchParams.set("search", parametros.search);
  url.searchParams.set("sortBy", parametros.sortBy);
  url.searchParams.set("order", parametros.order);

  if (parametros.categoria) {
    url.searchParams.set("categoria", parametros.categoria);
  }

  const respuesta = await fetch(url, { signal });
  await comprobarRespuesta(respuesta);
  return (await respuesta.json()) as RespuestaProductos;
};

export const fetchProducto = async (
  id: string,
  signal?: AbortSignal,
): Promise<Producto> => {
  const respuesta = await fetch(`${API_URL}/${encodeURIComponent(id)}`, { signal });
  await comprobarRespuesta(respuesta);
  const datos = (await respuesta.json()) as RespuestaProducto;
  return datos.data;
};

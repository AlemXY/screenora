import type { RequestHandler } from "express";
import mongoose from "mongoose";
import { verificarMongoDB } from "../../shared/utils/verificarMongoDB";
import { listarProductos, obtenerProductoPorId } from "./producto.service";

const parametroTexto = (valor: unknown): string =>
  typeof valor === "string" ? valor.trim() : "";

const parametroEntero = (valor: unknown, predeterminado: number): number => {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : predeterminado;
};

export const listarProductosPorCategoria: RequestHandler = async (req, res) => {
  if (!verificarMongoDB(res)) return;

  const categoria = parametroTexto(req.query.categoria);
  const busqueda = parametroTexto(req.query.search).slice(0, 100);
  const paginaTexto = parametroTexto(req.query.page);
  const limiteTexto = parametroTexto(req.query.limit);
  const pagina = parametroEntero(req.query.page, 1);
  const limite = parametroEntero(req.query.limit, 8);
  const ordenarPorSolicitado = parametroTexto(req.query.sortBy);
  const ordenSolicitado = parametroTexto(req.query.order).toLowerCase();
  const columnasPermitidas = ["titulo", "año", "puntuacion", "createdAt"] as const;

  if (
    (paginaTexto && (!/^\d+$/.test(paginaTexto) || Number(paginaTexto) < 1)) ||
    (limiteTexto && (!/^\d+$/.test(limiteTexto) || Number(limiteTexto) < 1 || Number(limiteTexto) > 24))
  ) {
    res.status(400).json({
      success: false,
      error: "Los parámetros page y limit deben ser enteros positivos; limit no puede superar 24",
    });
    return;
  }

  if (categoria && !mongoose.isObjectIdOrHexString(categoria)) {
    res.status(400).json({
      success: false,
      error: "El parámetro categoria no es válido",
    });
    return;
  }

  if (
    ordenarPorSolicitado &&
    !columnasPermitidas.includes(ordenarPorSolicitado as (typeof columnasPermitidas)[number])
  ) {
    res.status(400).json({
      success: false,
      error: "El campo de ordenamiento no está permitido",
    });
    return;
  }

  if (ordenSolicitado && ordenSolicitado !== "asc" && ordenSolicitado !== "desc") {
    res.status(400).json({
      success: false,
      error: "El orden debe ser asc o desc",
    });
    return;
  }

  try {
    const resultado = await listarProductos({
      categoria: categoria || undefined,
      busqueda,
      pagina,
      limite,
      ordenarPor: (ordenarPorSolicitado || "titulo") as "titulo" | "año" | "puntuacion" | "createdAt",
      orden: ordenSolicitado === "desc" ? -1 : 1,
    });

    res.status(200).json({
      success: true,
      ...resultado,
    });
  } catch (error) {
    console.error("Error al obtener productos:", error);
    res.status(500).json({
      success: false,
      error: "No se pudieron obtener los productos",
    });
  }
};

export const obtenerProducto: RequestHandler = async (req, res) => {
  if (!verificarMongoDB(res)) return;

  const id = parametroTexto(req.params.id);

  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({
      success: false,
      error: "El identificador del producto no es válido",
    });
    return;
  }

  try {
    const producto = await obtenerProductoPorId(id);

    if (!producto) {
      res.status(404).json({
        success: false,
        error: "No se encontró el contenido solicitado",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: producto,
    });
  } catch (error) {
    console.error("Error al consultar el producto:", error);
    res.status(500).json({
      success: false,
      error: "No se pudo consultar el contenido",
    });
  }
};

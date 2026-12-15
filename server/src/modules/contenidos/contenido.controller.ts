import type { RequestHandler, Response } from "express";
import mongoose from "mongoose";

import Contenido from "./Contenido";
import { verificarMongoDB } from "../../shared/utils/verificarMongoDB";
import {
  eliminarProductoSincronizado,
  sincronizarContenidoConProducto,
} from "./contenido.producto.service";

const esObjetoJSON = (valor: unknown): valor is Record<string, unknown> => {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
};

const camposContenido = [
  "titulo",
  "tipo",
  "genero",
  "año",
  "duracion_minutos",
  "clasificacion",
  "puntuacion",
] as const;

const obtenerDatosContenido = (datos: Record<string, unknown>) => ({
  titulo: datos.titulo,
  tipo: datos.tipo,
  genero: datos.genero,
  año: datos.año,
  duracion_minutos: datos.duracion_minutos,
  clasificacion: datos.clasificacion,
  puntuacion: datos.puntuacion,
  imagen: typeof datos.imagen === "string" ? datos.imagen.trim() : "",
});


const validarUrlImagen = (valor: unknown): string | null => {
  if (valor === undefined || valor === null || valor === "") return null;
  if (typeof valor !== "string") return "El enlace de imagen no es válido.";
  try {
    const url = new URL(valor.trim());
    if (url.protocol !== "https:") return "El enlace de imagen debe utilizar HTTPS.";
    return null;
  } catch {
    return "Ingresa un enlace HTTPS válido para la imagen.";
  }
};

const manejarErrorContenido = (
  error: unknown,
  res: Response,
  mensaje: string,
): void => {
  if (error instanceof mongoose.Error.ValidationError) {
    const detalles = Object.values(error.errors).map(
      (detalle) => detalle.message,
    );

    res.status(400).json({
      error: "Datos del contenido inválidos",
      detalles,
    });

    return;
  }

  console.error(mensaje, error);

  res.status(500).json({
    error: mensaje,
  });
};

export const listarContenidos: RequestHandler = async (_req, res) => {
  if (!verificarMongoDB(res)) return;

  try {
    const contenidos = await Contenido.find().sort({
      createdAt: -1,
    });

    res.status(200).json(contenidos);
  } catch (error) {
    manejarErrorContenido(error, res, "No se pudieron obtener los contenidos");
  }
};

export const obtenerContenido: RequestHandler = async (req, res) => {
  if (!verificarMongoDB(res)) return;

  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({
      error: "El ID proporcionado no es válido",
    });
    return;
  }

  try {
    const contenido = await Contenido.findById(id);

    if (!contenido) {
      res.status(404).json({
        error: "Contenido no encontrado",
      });
      return;
    }

    res.status(200).json(contenido);
  } catch (error) {
    manejarErrorContenido(error, res, "No se pudo consultar el contenido");
  }
};

export const crearContenido: RequestHandler = async (req, res) => {
  if (!verificarMongoDB(res)) return;

  if (!esObjetoJSON(req.body)) {
    res.status(400).json({
      error: "Debes enviar un objeto JSON válido",
    });
    return;
  }

  const errorImagen = validarUrlImagen(req.body.imagen);
  if (errorImagen) {
    res.status(400).json({ error: errorImagen });
    return;
  }

  try {
    const datos = obtenerDatosContenido(req.body);

    const nuevoContenido = new Contenido(datos);
    await nuevoContenido.save();
    await sincronizarContenidoConProducto(nuevoContenido);

    res.status(201).json({
      mensaje: "Contenido registrado correctamente",
      contenido: nuevoContenido,
    });
  } catch (error) {
    manejarErrorContenido(error, res, "No se pudo registrar el contenido");
  }
};

export const actualizarContenido: RequestHandler = async (req, res) => {
  if (!verificarMongoDB(res)) return;

  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({
      error: "El ID proporcionado no es válido",
    });
    return;
  }

  if (!esObjetoJSON(req.body)) {
    res.status(400).json({
      error: "Debes enviar un objeto JSON válido",
    });
    return;
  }

  const errorImagen = validarUrlImagen(req.body.imagen);
  if (errorImagen) {
    res.status(400).json({ error: errorImagen });
    return;
  }

  const camposFaltantes = camposContenido.filter(
    (campo) => !Object.prototype.hasOwnProperty.call(req.body, campo),
  );

  if (camposFaltantes.length > 0) {
    res.status(400).json({
      error: "Faltan campos obligatorios",
      camposFaltantes,
    });
    return;
  }

  try {
    const datos = obtenerDatosContenido(req.body);
    const contenidoAnterior = await Contenido.findById(id);

    if (!contenidoAnterior) {
      res.status(404).json({
        error: "Contenido no encontrado",
      });
      return;
    }

    const contenidoActualizado = await Contenido.findByIdAndUpdate(
      id,
      { $set: datos },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!contenidoActualizado) {
      res.status(404).json({
        error: "Contenido no encontrado",
      });
      return;
    }

    await sincronizarContenidoConProducto(contenidoActualizado, {
      titulo: contenidoAnterior.titulo,
      tipo: contenidoAnterior.tipo,
    });

    res.status(200).json({
      mensaje: "Contenido actualizado correctamente",
      contenido: contenidoActualizado,
    });
  } catch (error) {
    manejarErrorContenido(error, res, "No se pudo actualizar el contenido");
  }
};

export const eliminarContenido: RequestHandler = async (req, res) => {
  if (!verificarMongoDB(res)) return;

  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({
      error: "El ID proporcionado no es válido",
    });
    return;
  }

  try {
    const contenidoEliminado = await Contenido.findByIdAndDelete(id);

    if (!contenidoEliminado) {
      res.status(404).json({
        error: "Contenido no encontrado",
      });
      return;
    }

    await eliminarProductoSincronizado(contenidoEliminado);

    res.status(200).json({
      mensaje: "Contenido eliminado correctamente",
      contenido: contenidoEliminado,
    });
  } catch (error) {
    manejarErrorContenido(error, res, "No se pudo eliminar el contenido");
  }
};

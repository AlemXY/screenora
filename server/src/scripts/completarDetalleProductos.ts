import "dotenv/config";
import mongoose from "mongoose";
import Producto from "../modules/productos/Producto";

const escaparHTML = (texto: string): string =>
  texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const completarDetalleProductos = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;
  const nombreBaseDatos = process.env.MONGODB_DB_NAME;

  if (!uri) {
    throw new Error("No se encontró MONGODB_URI.");
  }

  if (nombreBaseDatos !== "screenora_pa3_desarrollo") {
    throw new Error("Base de datos incorrecta. Operación cancelada.");
  }

  await mongoose.connect(uri, { dbName: nombreBaseDatos });

  console.log("Conectado con MongoDB Atlas.");

  const productos = await Producto.find()
    .select("_id titulo descripcion descripcionHTML valoracionesHTML puntuacion")
    .lean();

  let actualizados = 0;

  for (const producto of productos) {
    const cambios: {
      descripcionHTML?: string;
      valoracionesHTML?: string;
      puntuacion?: number;
    } = {};

    if (!producto.descripcionHTML?.trim()) {
      cambios.descripcionHTML = `<p>${escaparHTML(producto.descripcion ?? "")}</p>`;
    }

    if (
      !producto.valoracionesHTML?.trim() ||
      producto.valoracionesHTML.trim() ===
        "<p>Contenido incorporado al catálogo de SCREENORA.</p>"
    ) {
      cambios.valoracionesHTML =
        "<p><strong>Valoración editorial de muestra: 8.4/10.</strong></p><p>No hay comentarios de usuarios registrados para este contenido.</p>";
    }

    if (typeof producto.puntuacion !== "number") {
      cambios.puntuacion = 8.4;
    }

    if (Object.keys(cambios).length > 0) {
      await Producto.updateOne({ _id: producto._id }, { $set: cambios });
      actualizados += 1;
    }
  }

  console.log(`Productos revisados: ${productos.length}.`);
  console.log(`Productos completados: ${actualizados}.`);
  console.log("Los demás datos de los productos se conservaron.");
};

const ejecutar = async (): Promise<void> => {
  try {
    await completarDetalleProductos();
  } catch (error) {
    console.error(
      "Error al completar los detalles:",
      error instanceof Error ? error.message : "Error desconocido",
    );
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

void ejecutar();

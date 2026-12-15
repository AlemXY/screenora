import "dotenv/config";
import mongoose from "mongoose";
import Contenido from "../modules/contenidos/Contenido";
import { sincronizarContenidoConProducto } from "../modules/contenidos/contenido.producto.service";

const sincronizarContenidosCatalogo = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;
  const nombreBaseDatos = process.env.MONGODB_DB_NAME;

  if (!uri) throw new Error("No se configuró MONGODB_URI.");
  if (nombreBaseDatos !== "screenora_pa3_desarrollo") {
    throw new Error("La base de datos no coincide con SCREENORA. Operación cancelada.");
  }

  await mongoose.connect(uri, { dbName: nombreBaseDatos });
  const contenidos = await Contenido.find().sort({ createdAt: 1 });

  for (const contenido of contenidos) {
    await sincronizarContenidoConProducto(contenido);
    console.log(`Sincronizado: ${contenido.titulo}`);
  }

  console.log(`${contenidos.length} contenidos sincronizados con el catálogo.`);
};

const ejecutar = async (): Promise<void> => {
  try {
    await sincronizarContenidosCatalogo();
  } catch (error) {
    console.error(
      "No se pudo sincronizar el catálogo:",
      error instanceof Error ? error.message : "Error desconocido",
    );
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
};

void ejecutar();

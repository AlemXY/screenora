import "dotenv/config";
import mongoose from "mongoose";
import Categoria from "../modules/categorias/Categoria";
import Producto from "../modules/productos/Producto";

const cambios = [
  {
    anterior: "Acción",
    datos: {
      nombre: "Acción y aventura",
      descripcion: "Películas y series llenas de acción y aventura.",
      foto: "/imagenes/banner/the-boys.jpg",
    },
  },
  {
    anterior: "Ciencia ficción",
    datos: {
      nombre: "Misterio y suspenso",
      descripcion: "Historias de misterio, investigación y suspenso.",
      foto: "/imagenes/banner/dark.jpg",
    },
  },
];

const actualizarCategorias = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;
  const nombreBaseDatos = process.env.MONGODB_DB_NAME;

  if (!uri) {
    throw new Error("No se configuró MONGODB_URI.");
  }

  if (nombreBaseDatos !== "screenora_pa3_desarrollo") {
    throw new Error("La base de datos no coincide con SCREENORA.");
  }

  await mongoose.connect(uri, { dbName: nombreBaseDatos });

  for (const cambio of cambios) {
    const categoriaAnterior = await Categoria.findOne({ nombre: cambio.anterior });
    const categoriaDestino = await Categoria.findOne({ nombre: cambio.datos.nombre });

    if (categoriaAnterior && categoriaDestino) {
      await Producto.updateMany(
        { categoria: categoriaAnterior._id },
        { $set: { categoria: categoriaDestino._id } },
      );
      await Categoria.deleteOne({ _id: categoriaAnterior._id });
    } else if (categoriaAnterior) {
      await Categoria.updateOne(
        { _id: categoriaAnterior._id },
        { $set: cambio.datos },
        { runValidators: true },
      );
    } else {
      await Categoria.updateOne(
        { nombre: cambio.datos.nombre },
        { $set: cambio.datos },
        { upsert: true, runValidators: true },
      );
    }
  }
};

const ejecutar = async (): Promise<void> => {
  try {
    await actualizarCategorias();
    console.log("Categorías actualizadas correctamente.");
  } catch (error) {
    console.error(
      "No se pudieron actualizar las categorías:",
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

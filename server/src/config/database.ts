import mongoose from "mongoose";

export const conectarBaseDatos = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;
  const nombreBaseDatos = process.env.MONGODB_DB_NAME;

  if (!uri) {
    throw new Error("No se configuró MONGODB_URI.");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    family: 4,
    dbName: nombreBaseDatos || undefined,
  });
};

export const desconectarBaseDatos = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

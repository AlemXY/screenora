import "dotenv/config";
import app from "./app";
import { conectarBaseDatos, desconectarBaseDatos } from "./config/database";

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "0.0.0.0";

const iniciarServidor = async (): Promise<void> => {
  try {
    await conectarBaseDatos();
    console.log("Conexión exitosa con MongoDB Atlas");
    console.log("Base de datos activa:", process.env.MONGODB_DB_NAME || "predeterminada");
    app.listen(port, host, () => {
      console.log(`Servidor ejecutándose en ${host}:${port}`);
    });
  } catch (error) {
    console.error(
      "No se pudo iniciar SCREENORA:",
      error instanceof Error ? error.message : "Error desconocido",
    );
    process.exitCode = 1;
  }
};

const cerrarServidor = async (): Promise<void> => {
  await desconectarBaseDatos();
  process.exit(0);
};

process.on("SIGINT", () => void cerrarServidor());
process.on("SIGTERM", () => void cerrarServidor());

void iniciarServidor();

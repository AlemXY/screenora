import path from "node:path";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./modules/auth/auth.routes";
import contenidoRoutes from "./modules/contenidos/contenido.routes";
import miListaRoutes from "./modules/mi-lista/miLista.routes";
import directorRoutes from "./modules/directores/director.routes";
import categoriaRoutes from "./modules/categorias/categoria.routes";
import productoRoutes from "./modules/productos/producto.routes";

const app = express();

if (process.env.RENDER === "true") {
  app.set("trust proxy", 1);
}

const origenesConfigurados = (process.env.CLIENT_URLS || "")
  .split(",")
  .map((origen) => origen.trim())
  .filter(Boolean);

const origenesPermitidos = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://screenora.netlify.app",
  "https://screenora-31j.pages.dev",
  "https://screenora-pa4.netlify.app",
  ...origenesConfigurados,
]);

app.use(
  cors({
    origin: (origen, callback) => {
      if (!origen || origenesPermitidos.has(origen)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origen no autorizado por CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "200kb" }));
app.use(
  "/imagenes",
  express.static(path.join(__dirname, "../public/imagenes"), {
    fallthrough: false,
    maxAge: "7d",
  }),
);

app.get("/", (_req, res) => {
  res.status(200).json({
    nombre: "SCREENORA API",
    estado: "operativo",
    version: "1.0.0",
  });
});

app.get("/estado-mongodb", (_req, res) => {
  const conectado = mongoose.connection.readyState === 1;
  res.status(conectado ? 200 : 503).json({
    mongodb: conectado ? "Conectado" : "Desconectado",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/contenidos", contenidoRoutes);
app.use("/api/mi-lista", miListaRoutes);
app.use("/api/directores", directorRoutes);
app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos", productoRoutes);

app.use((_req, res) => {
  res.status(404).json({
    error: "La ruta solicitada no existe",
  });
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const mensaje = error instanceof Error ? error.message : "Error interno del servidor";
  const estado = mensaje.includes("CORS") ? 403 : 500;
  res.status(estado).json({ error: mensaje });
});

export default app;

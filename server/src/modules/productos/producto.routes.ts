import { Router } from "express";
import {
  listarProductosPorCategoria,
  obtenerProducto,
} from "./producto.controller";

const router = Router();

router.get("/", listarProductosPorCategoria);
router.get("/:id", obtenerProducto);

export default router;

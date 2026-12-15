import { Router } from "express";

import {
  listarContenidos,
  obtenerContenido,
  crearContenido,
  actualizarContenido,
  eliminarContenido,
} from "./contenido.controller";

import { protegerAdministrador } from "../auth/middlewares/protegerAdministrador";

const router = Router();

router.get("/", listarContenidos);
router.get("/:id", obtenerContenido);

router.post("/", protegerAdministrador, crearContenido);

router.put("/:id", protegerAdministrador, actualizarContenido);

router.delete("/:id", protegerAdministrador, eliminarContenido);

export default router;

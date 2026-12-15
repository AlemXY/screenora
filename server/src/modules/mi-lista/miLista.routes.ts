import { Router } from "express";

import {
  listarMiLista,
  agregarMiLista,
  actualizarMiLista,
  eliminarMiLista,
} from "./miLista.controller";

import { protegerUsuario } from "../auth/middlewares/protegerUsuario";

const router = Router();

router.use(protegerUsuario);

router.get("/", listarMiLista);

router.post("/", agregarMiLista);

router.put("/:id", actualizarMiLista);

router.delete("/:id", eliminarMiLista);

export default router;

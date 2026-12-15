import { Router } from "express";
import { listarCategorias } from "./categoria.controller";

const router = Router();

router.get("/", listarCategorias);

export default router;

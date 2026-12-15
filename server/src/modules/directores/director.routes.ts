import { Router } from "express";
import { listarDirectores } from "./director.controller";

const router = Router();

router.get("/", listarDirectores);

export default router;

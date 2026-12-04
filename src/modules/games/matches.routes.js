import { Router } from "express";
import {
  answerController,
  getMatchController
} from "./games.controller.js";

const router = Router();

router.post("/:id/respuestas", answerController);
router.get("/:id", getMatchController);

export default router;

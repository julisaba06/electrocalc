import { Router } from "express";
import {
  answerController,
  getGameQuestionsController,
  getGamesController,
  getMatchController,
  startMatchController
} from "./games.controller.js";

const router = Router();

router.get("/", getGamesController);
router.get("/:id/preguntas", getGameQuestionsController);
router.post("/:id/partidas", startMatchController);

export default router;

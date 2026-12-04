import {
  createMatch,
  findGameById,
  getMatchResult,
  listGames,
  listQuestions,
  submitAnswer
} from "./games.service.js";

function createHttpError(statusCode, mensaje) {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
}

function parsePositiveId(value, fieldName) {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw createHttpError(400, `${fieldName} debe ser un identificador entero positivo.`);
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id)) {
    throw createHttpError(400, `${fieldName} está fuera del rango permitido.`);
  }

  return id;
}

function validateAnswer(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, "El body debe ser un objeto JSON.");
  }

  if (!Number.isSafeInteger(body.pregunta_id) || body.pregunta_id < 1) {
    throw createHttpError(400, "pregunta_id debe ser un entero positivo.");
  }

  if (!Number.isSafeInteger(body.opcion_id) || body.opcion_id < 1) {
    throw createHttpError(400, "opcion_id debe ser un entero positivo.");
  }

  return {
    preguntaId: body.pregunta_id,
    opcionId: body.opcion_id
  };
}

export function getGamesController(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      mensaje: "Juegos encontrados.",
      data: listGames()
    });
  } catch (error) {
    next(error);
  }
}

export function getGameQuestionsController(req, res, next) {
  try {
    const gameId = parsePositiveId(req.params.id, "id");

    if (!findGameById(gameId)) {
      throw createHttpError(404, "El juego solicitado no existe.");
    }

    res.status(200).json({
      success: true,
      mensaje: "Preguntas encontradas.",
      data: listQuestions(gameId)
    });
  } catch (error) {
    next(error);
  }
}

export function startMatchController(req, res, next) {
  try {
    const gameId = parsePositiveId(req.params.id, "id");

    res.status(201).json({
      success: true,
      mensaje: "Partida iniciada.",
      data: createMatch(gameId)
    });
  } catch (error) {
    next(error);
  }
}

export function answerController(req, res, next) {
  try {
    const matchId = parsePositiveId(req.params.id, "id");
    const { preguntaId, opcionId } = validateAnswer(req.body);

    res.status(200).json({
      success: true,
      mensaje: "Respuesta registrada.",
      data: submitAnswer(matchId, preguntaId, opcionId)
    });
  } catch (error) {
    next(error);
  }
}

export function getMatchController(req, res, next) {
  try {
    const matchId = parsePositiveId(req.params.id, "id");

    res.status(200).json({
      success: true,
      mensaje: "Resultado de partida encontrado.",
      data: getMatchResult(matchId)
    });
  } catch (error) {
    next(error);
  }
}

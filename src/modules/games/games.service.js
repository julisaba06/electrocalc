import database from "../../config/database.js";

export function createHttpError(statusCode, mensaje) {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
}

export function listGames() {
  return database.prepare(`
    SELECT id, titulo, descripcion, dificultad
    FROM juegos
    ORDER BY id
  `).all();
}

export function findGameById(id) {
  return database.prepare(`
    SELECT id, titulo, descripcion, dificultad
    FROM juegos
    WHERE id = ?
  `).get(id);
}

export function listQuestions(gameId) {
  return database.prepare(`
    SELECT
      preguntas.id,
      preguntas.pregunta,
      preguntas.explicacion,
      (
        SELECT COUNT(*)
        FROM opciones
        WHERE opciones.pregunta_id = preguntas.id
      ) AS cantidad_opciones
    FROM preguntas
    WHERE preguntas.juego_id = ?
    ORDER BY preguntas.id
  `).all(gameId).map(question => ({
    id: question.id,
    pregunta: question.pregunta,
    cantidad_opciones: question.cantidad_opciones,
    opciones: database.prepare(`
      SELECT id, texto
      FROM opciones
      WHERE pregunta_id = ?
      ORDER BY id
    `).all(question.id)
  }));
}

export function createMatch(gameId) {
  const game = findGameById(gameId);

  if (!game) {
    throw createHttpError(404, "El juego solicitado no existe.");
  }

  const result = database.prepare(`
    INSERT INTO partidas (juego_id, puntaje)
    VALUES (?, 0)
  `).run(gameId);

  return {
    id: result.lastInsertRowid,
    juego_id: gameId,
    puntaje: 0,
    fecha: database.prepare("SELECT fecha FROM partidas WHERE id = ?")
      .get(result.lastInsertRowid).fecha
  };
}

export function submitAnswer(matchId, preguntaId, opcionId) {
  const match = database.prepare(`
    SELECT id, juego_id, puntaje
    FROM partidas
    WHERE id = ?
  `).get(matchId);

  if (!match) {
    throw createHttpError(404, "La partida solicitada no existe.");
  }

  const question = database.prepare(`
    SELECT
      preguntas.id,
      preguntas.juego_id,
      preguntas.explicacion
    FROM preguntas
    JOIN juegos ON juegos.id = preguntas.juego_id
    WHERE preguntas.id = ?
  `).get(preguntaId);

  if (!question) {
    throw createHttpError(404, "La pregunta solicitada no existe.");
  }

  if (question.juego_id !== match.juego_id) {
    throw createHttpError(400, "La pregunta no pertenece al juego de esta partida.");
  }

  const option = database.prepare(`
    SELECT id, pregunta_id, texto, es_correcta
    FROM opciones
    WHERE id = ? AND pregunta_id = ?
  `).get(opcionId, preguntaId);

  if (!option) {
    throw createHttpError(400, "La opción no pertenece a la pregunta indicada.");
  }

  const duplicated = database.prepare(`
    SELECT id
    FROM respuestas
    WHERE partida_id = ? AND pregunta_id = ?
  `).get(matchId, preguntaId);

  if (duplicated) {
    throw createHttpError(409, "Esta pregunta ya fue respondida en la partida.");
  }

  const isCorrect = option.es_correcta === 1;

  const transaction = database.transaction(() => {
    database.prepare(`
      INSERT INTO respuestas (
        partida_id,
        pregunta_id,
        opcion_id,
        es_correcta
      ) VALUES (?, ?, ?, ?)
    `).run(matchId, preguntaId, opcionId, isCorrect ? 1 : 0);

    if (isCorrect) {
      database.prepare(`
        UPDATE partidas
        SET puntaje = puntaje + 1
        WHERE id = ?
      `).run(matchId);
    }
  });

  transaction();

  const updatedMatch = database.prepare(`
    SELECT puntaje
    FROM partidas
    WHERE id = ?
  `).get(matchId);

  return {
    correcta: isCorrect,
    explicacion: question.explicacion,
    puntaje: updatedMatch.puntaje
  };
}

export function getMatchResult(matchId) {
  const match = database.prepare(`
    SELECT
      partidas.id,
      partidas.juego_id,
      juegos.titulo AS juego,
      partidas.puntaje,
      partidas.fecha,
      (
        SELECT COUNT(*)
        FROM preguntas
        WHERE preguntas.juego_id = partidas.juego_id
      ) AS preguntas_totales,
      (
        SELECT COUNT(*)
        FROM respuestas
        WHERE respuestas.partida_id = partidas.id
      ) AS respuestas_realizadas
    FROM partidas
    JOIN juegos ON juegos.id = partidas.juego_id
    WHERE partidas.id = ?
  `).get(matchId);

  if (!match) {
    throw createHttpError(404, "La partida solicitada no existe.");
  }

  const answers = database.prepare(`
    SELECT
      respuestas.pregunta_id,
      preguntas.pregunta,
      respuestas.opcion_id,
      opciones.texto AS opcion,
      respuestas.es_correcta
    FROM respuestas
    JOIN preguntas ON preguntas.id = respuestas.pregunta_id
    JOIN opciones ON opciones.id = respuestas.opcion_id
      AND opciones.pregunta_id = respuestas.pregunta_id
    WHERE respuestas.partida_id = ?
    ORDER BY respuestas.id
  `).all(matchId);

  return { ...match, respuestas: answers };
}

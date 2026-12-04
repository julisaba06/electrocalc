import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import app from "../src/app.js";

let server;
let baseUrl;

beforeAll(async () => {
  await new Promise(resolve => {
    server = app.listen(0, "127.0.0.1", resolve);
  });

  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
});

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = await response.json();

  return { response, body };
}

describe("ElectricalC API", () => {
  test("GET /api responde correctamente", async () => {
    const { response, body } = await request("/api");

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data.areas)).toBe(true);
  });

  test("Ley de Ohm calcula corriente", async () => {
    const { response, body } = await request("/api/calculadora/ohm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voltage: 12, resistance: 4 })
    });

    expect(response.status).toBe(200);
    expect(body.data.current).toBe(3);
  });

  test("Ley de Ohm rechaza división por cero", async () => {
    const { response, body } = await request("/api/calculadora/ohm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voltage: 12, current: 0 })
    });

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
  });

  test("El glosario lista categorías iniciales", async () => {
    const { response, body } = await request("/api/categorias");

    expect(response.status).toBe(200);
    expect(body.data.length).toBeGreaterThanOrEqual(6);
  });

  test("Buscar Multímetro", async () => {
    const { response, body } = await request("/api/terminos?buscar=multimetro");

    expect(response.status).toBe(200);
    expect(body.data[0].nombre).toBe("Multímetro");
  });

  test("Las preguntas no exponen es_correcta", async () => {
    const { response, body } = await request("/api/juegos/2/preguntas");

    expect(response.status).toBe(200);
    expect(body.data[0].opciones[0].es_correcta).toBeUndefined();
  });

  test("El CRUD del glosario crea, actualiza y elimina un término", async () => {
    const nombre = `Término Jest ${Date.now()}`;

    const created = await request("/api/terminos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoria_id: 1,
        nombre,
        descripcion: "Descripción temporal creada por Jest.",
        importancia: "informativa"
      })
    });

    expect(created.response.status).toBe(201);

    const id = created.body.data.id;

    const updated = await request(`/api/terminos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoria_id: 1,
        nombre: `${nombre} actualizado`,
        descripcion: "Descripción temporal actualizada por Jest.",
        importancia: "precaucion"
      })
    });

    expect(updated.response.status).toBe(200);
    expect(updated.body.data.nombre).toContain("actualizado");

    const deleted = await request(`/api/terminos/${id}`, {
      method: "DELETE"
    });

    expect(deleted.response.status).toBe(200);
  });

  test("Una partida calcula el puntaje y rechaza responder dos veces", async () => {
    const games = await request("/api/juegos");
    const tools = games.body.data.find(game => game.titulo === "Reconocé las herramientas");

    const match = await request(`/api/juegos/${tools.id}/partidas`, {
      method: "POST"
    });

    expect(match.response.status).toBe(201);

    const questions = await request(`/api/juegos/${tools.id}/preguntas`);
    const question = questions.body.data[0];
    const correctOption = question.opciones.find(option => option.texto === "Multímetro");

    const answer = await request(`/api/partidas/${match.body.data.id}/respuestas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pregunta_id: question.id,
        opcion_id: correctOption.id
      })
    });

    expect(answer.response.status).toBe(200);
    expect(answer.body.data.correcta).toBe(true);
    expect(answer.body.data.puntaje).toBe(1);

    const duplicate = await request(`/api/partidas/${match.body.data.id}/respuestas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pregunta_id: question.id,
        opcion_id: correctOption.id
      })
    });

    expect(duplicate.response.status).toBe(409);

    const result = await request(`/api/partidas/${match.body.data.id}`);

    expect(result.response.status).toBe(200);
    expect(result.body.data.puntaje).toBe(1);
  });

  test("Los errores 404 mantienen la estructura JSON", async () => {
    const term = await request("/api/terminos/999999");
    const route = await request("/ruta-inexistente");

    expect(term.response.status).toBe(404);
    expect(term.body.success).toBe(false);
    expect(route.response.status).toBe(404);
    expect(route.body.success).toBe(false);
  });

  test("JSON inválido devuelve 400 con respuesta segura", async () => {
    const { response, body } = await request("/api/terminos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"categoria_id":1,"nombre":'
    });

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.mensaje).toBe("El JSON enviado tiene un formato inválido.");
  });

  test("Content-Type incorrecto devuelve 415", async () => {
    const { response, body } = await request("/api/terminos", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: "texto plano"
    });

    expect(response.status).toBe(415);
    expect(body.success).toBe(false);
  });

  test("Una opción inexistente devuelve 400", async () => {
    const games = await request("/api/juegos");
    const tools = games.body.data.find(game => game.titulo === "Reconocé las herramientas");

    const match = await request(`/api/juegos/${tools.id}/partidas`, {
      method: "POST"
    });

    const questions = await request(`/api/juegos/${tools.id}/preguntas`);
    const question = questions.body.data[0];

    const answer = await request(`/api/partidas/${match.body.data.id}/respuestas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pregunta_id: question.id,
        opcion_id: 999999
      })
    });

    expect(answer.response.status).toBe(400);
    expect(answer.body.success).toBe(false);
  });
});

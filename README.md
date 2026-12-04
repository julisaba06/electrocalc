# ElectricalC

ElectricalC es una API REST educativa orientada al aprendizaje básico de electricidad. Permite consultar un glosario, realizar cálculos eléctricos y practicar conceptos mediante juegos de preguntas y respuestas.

## Tecnología

- Node.js
- Express
- ES Modules
- SQLite
- better-sqlite3
- dotenv
- cors
- nodemon
- Jest

## Requisitos

- Node.js 18 o superior.
- npm.
- Windows, Linux o macOS.

## Instalación

```powershell
cd electrocalc
npm install
```

## Variables de entorno

Copiar `.env.example` como `.env`:

```text
PORT=3000
CORS_ORIGIN=* 
```

- `PORT`: puerto del servidor.
- `CORS_ORIGIN`: origen permitido por CORS.

## Ejecución

### Desarrollo

```powershell
npm run dev
```

### Producción local

```powershell
npm start
```

La API estará disponible en `http://localhost:3000`.

## Pruebas

```powershell
npm test
```

Las pruebas utilizan Jest y no requieren frameworks adicionales.

## Base de datos

La base SQLite se encuentra en `database/electricalc.db`.

- `database/init.sql`: estructura y claves foráneas.
- `database/seeds.sql`: datos iniciales.
- `electricalc.db`: archivo ignorado por Git y generado al iniciar la aplicación.

La conexión activa `PRAGMA foreign_keys = ON`.

Tablas principales:

- `categorias`
- `terminos`
- `juegos`
- `preguntas`
- `opciones`
- `partidas`
- `respuestas`

## Organización

```text
src/
  app.js
  server.js
  config/
  middlewares/
  modules/
    calculator/
    glossary/
    games/
database/
postman/
tests/
```

- Routes: definen endpoints.
- Controllers: validan solicitudes y forman respuestas HTTP.
- Services: contienen lógica de negocio y acceso SQL.
- Middlewares: manejan errores y rutas inexistentes.

## Endpoints

### Información

- `GET /`
- `GET /api`

### Calculadora

- `POST /api/calculadora/ohm`
- `POST /api/calculadora/potencia`
- `POST /api/calculadora/conversion`

Ejemplo Ley de Ohm:

```json
{
  "voltage": 12,
  "resistance": 4
}
```

Respuesta:

```json
{
  "success": true,
  "mensaje": "Ley de Ohm calculada correctamente.",
  "data": {
    "voltage": 12,
    "current": 3,
    "resistance": 4
  }
}
```

Ejemplo potencia:

```json
{
  "power": 24,
  "voltage": 12
}
```

Ejemplo conversión:

```json
{
  "unit": "kW",
  "value": 2
}
```

Las rutas públicas definitivas utilizan únicamente el prefijo `/api/calculadora`.

### Categorías y glosario

- `GET /api/categorias`
- `GET /api/terminos`
- `GET /api/terminos/:id`
- `GET /api/terminos?categoria=1`
- `GET /api/terminos?buscar=multimetro`
- `POST /api/terminos`
- `PUT /api/terminos/:id`
- `DELETE /api/terminos/:id`

Ejemplo crear término:

```json
{
  "categoria_id": 3,
  "nombre": "Multímetro",
  "descripcion": "Instrumento utilizado para realizar mediciones eléctricas.",
  "imagen": null,
  "importancia": "precaucion"
}
```

### Juegos

- `GET /api/juegos`
- `GET /api/juegos/:id/preguntas`
- `POST /api/juegos/:id/partidas`
- `POST /api/partidas/:id/respuestas`
- `GET /api/partidas/:id`

Las preguntas no incluyen `es_correcta` antes de responder. El backend consulta la opción seleccionada y calcula el puntaje.

Ejemplo respuesta:

```json
{
  "pregunta_id": 1,
  "opcion_id": 2
}
```

## Prueba con Postman

1. Iniciar la API.
2. Importar `postman/ElectricalC.postman_collection.json`.
3. Verificar que `baseUrl` sea `http://localhost:3000`.
4. Ejecutar las solicitudes por orden.

Flujo recomendado:

1. Consultar juegos.
2. Consultar las preguntas de un juego.
3. Iniciar una partida con el ID del juego.
4. Enviar una respuesta con la pregunta y la opción elegida.
5. Consultar el resultado con el ID de la partida.

Las pruebas de Postman usan las variables `gameId`, `matchId`, `questionId` y `optionId`. Actualizá `matchId` con el ID obtenido al iniciar la partida.

## Estructura de respuestas

Éxito:

```json
{
  "success": true,
  "mensaje": "Operación realizada.",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "mensaje": "Descripción clara del error"
}
```

## Seguridad y alcance

El proyecto no implementa autenticación ni usuarios. El contenido educativo no reemplaza la intervención de un electricista habilitado ni las verificaciones reglamentarias. Las actividades deben realizarse sobre circuitos didácticos de baja tensión y dentro del contexto de la normativa aplicable.

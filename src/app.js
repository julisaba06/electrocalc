import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import calculatorRoutes from "./modules/calculator/calculator.routes.js";
import categoriesRoutes from "./modules/glossary/categories.routes.js";
import termsRoutes from "./modules/glossary/terms.routes.js";
import gamesRoutes from "./modules/games/games.routes.js";
import matchesRoutes from "./modules/games/matches.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";

const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: "16kb", strict: true }));

app.use((req, res, next) => {
  const methodsWithBody = ["POST", "PUT", "PATCH"];
  const contentLength = Number(req.headers["content-length"] || 0);

  if (
    methodsWithBody.includes(req.method)
    && (contentLength > 0 || req.headers["transfer-encoding"])
    && !req.is("application/json")
  ) {
    const error = new Error("Content-Type debe ser application/json.");
    error.statusCode = 415;
    return next(error);
  }

  next();
});

app.get("/", (req, res) => {
  res.json({
    name: "ElectricalC API",
    version: "1.0.0",
    status: "online"
  });
});

app.get("/api", (req, res) => {
  res.json({
    success: true,
    mensaje: "Bienvenido a ElectricalC API",
    data: {
      version: "1.0.0",
      areas: ["calculadora", "glosario", "juegos"]
    }
  });
});

app.use("/api/calculadora", calculatorRoutes);
app.use("/api/categorias", categoriesRoutes);
app.use("/api/terminos", termsRoutes);
app.use("/api/juegos", gamesRoutes);
app.use("/api/partidas", matchesRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

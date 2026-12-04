export function errorHandler(error, req, res, next) {
  let rawStatusCode = error.statusCode ?? error.status;
  let mensaje = error.message;

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    rawStatusCode = 400;
    mensaje = "El JSON enviado tiene un formato inválido.";
  } else if (error.type === "entity.too.large") {
    rawStatusCode = 413;
    mensaje = "El body excede el tamaño máximo permitido.";
  } else if (typeof error.code === "string" && error.code.startsWith("SQLITE_CONSTRAINT")) {
    rawStatusCode = 409;
    mensaje = "La operación viola una restricción de datos.";
  }

  const statusCode = Number.isInteger(rawStatusCode)
    && rawStatusCode >= 400
    && rawStatusCode <= 599
      ? rawStatusCode
      : 500;

  if (statusCode === 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    mensaje: statusCode === 500
      ? "Error interno del servidor."
      : mensaje
  });
}

export function createValidationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

export function validateBody(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw createValidationError("El body debe ser un objeto JSON.");
  }

  return body;
}

export function validateNumber(value, fieldName, options = {}) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw createValidationError(`${fieldName} debe ser un número válido.`);
  }

  if (options.positive && value <= 0) {
    throw createValidationError(`${fieldName} debe ser mayor que cero.`);
  }

  if (options.nonNegative && value < 0) {
    throw createValidationError(`${fieldName} no puede ser negativo.`);
  }

  return value;
}

export function validateExactlyTwo(values, names) {
  const provided = names.filter(name => values[name] !== undefined && values[name] !== null);

  if (provided.length !== 2) {
    throw createValidationError("Debes proporcionar exactamente dos valores.");
  }

  return provided;
}

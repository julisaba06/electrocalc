import {
  createValidationError,
  validateBody,
  validateExactlyTwo,
  validateNumber
} from "./calc.validators.js";

// LEY DE OHM

export function calculateOhm(body) {
  validateBody(body);

  let { voltage, current, resistance } = body;
  validateExactlyTwo(body, ["voltage", "current", "resistance"]);

  if (voltage !== undefined && voltage !== null) {
    voltage = validateNumber(voltage, "voltage", { nonNegative: true });
  }

  if (current !== undefined && current !== null) {
    current = validateNumber(current, "current", { nonNegative: true });
  }

  if (resistance !== undefined && resistance !== null) {
    resistance = validateNumber(resistance, "resistance", { positive: true });
  }

  if (voltage === undefined || voltage === null) {
    voltage = current * resistance;
  } else if (current === undefined || current === null) {
    if (resistance === 0) {
      throw createValidationError("La resistencia debe ser mayor que cero.");
    }
    current = voltage / resistance;
  } else if (resistance === undefined || resistance === null) {
    if (current === 0) {
      throw createValidationError("La corriente debe ser mayor que cero.");
    }
    resistance = voltage / current;
  }

  return { voltage, current, resistance };
}

// POTENCIA ELÉCTRICA

export function calculatePower(body) {
  validateBody(body);

  let { voltage, current, power } = body;
  validateExactlyTwo(body, ["voltage", "current", "power"]);

  if (voltage !== undefined && voltage !== null) {
    voltage = validateNumber(voltage, "voltage", { nonNegative: true });
  }

  if (current !== undefined && current !== null) {
    current = validateNumber(current, "current", { nonNegative: true });
  }

  if (power !== undefined && power !== null) {
    power = validateNumber(power, "power", { nonNegative: true });
  }

  if (power === undefined || power === null) {
    power = voltage * current;
  } else if (voltage === undefined || voltage === null) {
    if (current === 0) {
      throw createValidationError("La corriente debe ser mayor que cero.");
    }
    voltage = power / current;
  } else if (current === undefined || current === null) {
    if (voltage === 0) {
      throw createValidationError("La tensión debe ser mayor que cero.");
    }
    current = power / voltage;
  }

  return { power, voltage, current };
}

// CONVERSIONES

const units = {
  mV: { quantity: "voltage", factor: 0.001 },
  V: { quantity: "voltage", factor: 1 },
  kV: { quantity: "voltage", factor: 1000 },
  mA: { quantity: "current", factor: 0.001 },
  A: { quantity: "current", factor: 1 },
  kA: { quantity: "current", factor: 1000 },
  mOhm: { quantity: "resistance", factor: 0.001 },
  Ohm: { quantity: "resistance", factor: 1 },
  kOhm: { quantity: "resistance", factor: 1000 },
  MOhm: { quantity: "resistance", factor: 1000000 },
  mW: { quantity: "power", factor: 0.001 },
  W: { quantity: "power", factor: 1 },
  kW: { quantity: "power", factor: 1000 },
  MW: { quantity: "power", factor: 1000000 }
};

export function convertUnit(body) {
  validateBody(body);
  const { unit, value } = body;
  const sourceUnit = units[unit];

  if (!sourceUnit) {
    throw createValidationError("La unidad indicada no está soportada.");
  }

  validateNumber(value, "value");

  const baseValue = value * sourceUnit.factor;
  const conversions = Object.entries(units)
    .filter(([, targetUnit]) => targetUnit.quantity === sourceUnit.quantity)
    .map(([targetUnit, definition]) => ({
      unit: targetUnit,
      value: baseValue / definition.factor
    }));

  return {
    quantity: sourceUnit.quantity,
    input: { value, unit },
    conversions
  };
}

// netlify/functions/convert-weight.js

// Factores de conversión: cuántos kilos equivale 1 unidad de cada tipo
const FACTORES = {
  kilos: 1,
  gramos: 0.001,
  toneladas: 1000, // toneladas métricas
  libras: 0.453592,
  onzas: 0.0283495,
};

function respuesta(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
    body: JSON.stringify(body),
  };
}

exports.handler = async function (event) {
  const { value, from, to } = event.queryStringParameters || {};

  if (value === undefined || !from || !to) {
    return respuesta(400, {
      success: false,
      error: "Parámetros faltantes",
      message: "Debe enviar 'value', 'from' y 'to' como query parameters",
    });
  }

  const numero = parseFloat(value);
  if (isNaN(numero)) {
    return respuesta(400, {
      success: false,
      error: "Valor inválido",
      message: `'${value}' no es un número válido`,
    });
  }

  const unidadOrigen = from.toLowerCase();
  const unidadDestino = to.toLowerCase();

  if (!FACTORES[unidadOrigen]) {
    return respuesta(400, {
      success: false,
      error: "Unidad no válida",
      message: `La unidad '${from}' no está soportada`,
    });
  }

  if (!FACTORES[unidadDestino]) {
    return respuesta(400, {
      success: false,
      error: "Unidad no válida",
      message: `La unidad '${to}' no está soportada`,
    });
  }

  const enKilos = numero * FACTORES[unidadOrigen];
  const resultado = enKilos / FACTORES[unidadDestino];

  const factorFinal = FACTORES[unidadOrigen] / FACTORES[unidadDestino];

  return respuesta(200, {
    success: true,
    data: {
      value: numero,
      from: unidadOrigen,
      to: unidadDestino,
      result: Number(resultado.toFixed(6)),
      formula: `value * ${Number(factorFinal.toFixed(6))}`,
    },
  });
};

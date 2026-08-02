// netlify/functions/convert-distance.js

// Factores de conversión: cuántos metros equivale 1 unidad de cada tipo
const FACTORES = {
  metros: 1,
  kilometros: 1000,
  centimetros: 0.01,
  millas: 1609.34,
  yardas: 0.9144,
  pies: 0.3048,
  pulgadas: 0.0254,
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

  // Validar que vengan los tres parámetros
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

  // Convertimos a metros primero, luego de metros a la unidad destino
  const enMetros = numero * FACTORES[unidadOrigen];
  const resultado = enMetros / FACTORES[unidadDestino];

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

// netlify/functions/convert-temperature.js

const UNIDADES_VALIDAS = ["celsius", "kelvin", "fahrenheit"];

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


function aCelsius(valor, unidad) {
  switch (unidad) {
    case "celsius":
      return valor;
    case "kelvin":
      return valor - 273.15;
    case "fahrenheit":
      return (valor - 32) * (5 / 9);
  }
}

function deCelsius(valorCelsius, unidad) {
  switch (unidad) {
    case "celsius":
      return valorCelsius;
    case "kelvin":
      return valorCelsius + 273.15;
    case "fahrenheit":
      return valorCelsius * (9 / 5) + 32;
  }
}

function obtenerFormula(from, to) {
  if (from === to) return "value";
  if (from === "celsius" && to === "fahrenheit") return "(value * 9/5) + 32";
  if (from === "celsius" && to === "kelvin") return "value + 273.15";
  if (from === "fahrenheit" && to === "celsius") return "(value - 32) * 5/9";
  if (from === "fahrenheit" && to === "kelvin") return "(value - 32) * 5/9 + 273.15";
  if (from === "kelvin" && to === "celsius") return "value - 273.15";
  if (from === "kelvin" && to === "fahrenheit") return "(value - 273.15) * 9/5 + 32";
  return "conversión vía Celsius";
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

  if (!UNIDADES_VALIDAS.includes(unidadOrigen)) {
    return respuesta(400, {
      success: false,
      error: "Unidad no válida",
      message: `La unidad '${from}' no está soportada`,
    });
  }

  if (!UNIDADES_VALIDAS.includes(unidadDestino)) {
    return respuesta(400, {
      success: false,
      error: "Unidad no válida",
      message: `La unidad '${to}' no está soportada`,
    });
  }

  // Validación física: Kelvin no puede ser negativo
  if (unidadOrigen === "kelvin" && numero < 0) {
    return respuesta(400, {
      success: false,
      error: "Valor inválido",
      message: "La temperatura en Kelvin no puede ser negativa",
    });
  }

  const enCelsius = aCelsius(numero, unidadOrigen);
  const resultado = deCelsius(enCelsius, unidadDestino);

  return respuesta(200, {
    success: true,
    data: {
      value: numero,
      from: unidadOrigen,
      to: unidadDestino,
      result: Number(resultado.toFixed(6)),
      formula: obtenerFormula(unidadOrigen, unidadDestino),
    },
  });
};

// paso 1: Cargamos las variables de entorno desde el archivo .env de forma nativa
process.loadEnvFile();

// paso 2: Importamos las funciones de cada módulo
const { crearMundo } = require('./mundo');
const { generarVerso } = require('./verso');
const { generarVoz } = require('./voz');

// paso 3: Función auxiliar para mapear errores técnicos a mensajes claros en español
function obtenerMensajeError(error) {
  if (error.name === 'TimeoutError') {
    return 'El servicio tardó demasiado en responder.';
  }
  if (error instanceof TypeError) {
    return 'No se pudo conectar. Revisa tu internet o la URL.';
  }
  if (error.status === 401 || error.status === 403) {
    return 'La API key no es válida. Revisa tu archivo .env.';
  }
  if (error.status === 402 || error.status === 429) {
    const espera = error.retryAfter ? ` (reintentar en ${error.retryAfter}s)` : '';
    return `Superaste el límite gratuito. Espera un momento${espera}.`;
  }
  if (error.status === 404 || error.status === 410) {
    return 'El modelo o la URL no existen. Revisa tu configuración.';
  }
  if (error.status === 400) {
    return 'El servicio rechazó la petición. Revisa el modelo, la voz o que el verso no supere los 200 caracteres.';
  }
  return error.message;
}

// paso 4: Función principal que orquesta los pasos 1 a 3
async function main() {
  try {
    const argumentos = process.argv.slice(2);

    console.log('=== INICIANDO VERSOS-IA ===');

    // paso 5: Paso 1 - Validar argumentos, crear el mundo y guardarlo en JSON
    console.log('Paso 1: Creando o cargando el mundo...');
    const datosMundo = crearMundo(argumentos);

    // paso 6: Paso 2 - Releer el JSON y generar el verso con el modelo de lenguaje
    console.log('Paso 2: Generando o leyendo el verso...');
    const verso = await generarVerso(datosMundo.id);

    // paso 7: Paso 3 - Convertir el verso en audio y guardarlo en .wav
    console.log('Paso 3: Generando o verificando el audio...');
    await generarVoz(datosMundo.id, verso);

    console.log('=== PROCESO COMPLETADO CON ÉXITO ===');
  } catch (error) {
    // paso 8: Mostramos el mensaje mapeado en español y marcamos código de salida 1
    console.error('Error:', obtenerMensajeError(error));
    process.exitCode = 1;
  }
}

// paso 9: Ejecutamos el flujo principal
main();

// paso 1: Importamos los módulos nativos fs y path
const fs = require('fs');
const path = require('path');

// paso 2: Función asíncrona para convertir el verso en audio usando Groq Orpheus
async function generarVoz(id, verso) {
  // paso 3: Configuramos la carpeta 'audios' y la ruta del archivo destino (.wav)
  const carpetaAudios = path.join(__dirname, '..', 'audios');
  const rutaArchivo = path.join(carpetaAudios, `mundo_${id}.wav`);

  // paso 4: Creamos la carpeta 'audios' si aún no existe
  if (!fs.existsSync(carpetaAudios)) {
    fs.mkdirSync(carpetaAudios, { recursive: true });
  }

  // paso 5: Si el audio ya existe, evitamos llamar a la API
  if (fs.existsSync(rutaArchivo)) {
    console.log(`[Voz] El audio audios/mundo_${id}.wav ya existe. Omitiendo llamada a la API...`);
    return rutaArchivo;
  }

  // paso 6: Leemos la configuración de Groq desde .env y limitamos el verso a 200 caracteres
  const apiUrl = process.env.GROQ_AUDIO_URL || 'https://api.groq.com/openai/v1/audio/speech';
  const modelo = process.env.GROQ_AUDIO_MODEL || 'canopylabs/orpheus-v1-english';
  const voz = process.env.GROQ_VOICE || 'hannah';
  const textoEntrada = verso.trim().slice(0, 200);

  // paso 7: Realizamos la petición POST a Groq Orpheus con timeout de 30 segundos
  console.log('[Voz] Generando audio con Groq (Orpheus V1 English)...');
  const respuesta = await fetch(apiUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(30000),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: modelo,
      input: textoEntrada,
      voice: voz,
      response_format: 'wav'
    })
  });

  // paso 8: Validamos que la respuesta HTTP sea correcta
  if (!respuesta.ok) {
    const error = new Error(`Error HTTP ${respuesta.status} al generar el audio.`);
    error.status = respuesta.status;
    error.retryAfter = respuesta.headers.get('retry-after');
    throw error;
  }

  // paso 9: Leemos los bytes del audio wav directamente y validamos que no estén vacíos
  const arrayBuffer = await respuesta.arrayBuffer();
  const bufferAudio = Buffer.from(arrayBuffer);

  if (bufferAudio.byteLength === 0) {
    throw new Error('La API devolvió un archivo de audio vacío (0 bytes).');
  }

  // paso 10: Guardamos el archivo .wav en disco
  fs.writeFileSync(rutaArchivo, bufferAudio);
  console.log(`[Voz] Audio guardado en: audios/mundo_${id}.wav (${bufferAudio.byteLength} bytes)`);

  return rutaArchivo;
}

// paso 11: Exportamos la función
module.exports = { generarVoz };

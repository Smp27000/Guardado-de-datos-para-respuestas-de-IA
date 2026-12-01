// paso 1: Importamos fs, path y leerMundo para releer el JSON desde disco
const fs = require('fs');
const path = require('path');
const { leerMundo } = require('./mundo');

// paso 2: Función asíncrona para generar y guardar el verso del mundo
async function generarVerso(id) {
  // paso 3: Releemos el objeto del mundo directamente desde el archivo JSON
  const datosMundo = leerMundo(id);

  const carpetaVersos = path.join(__dirname, '..', 'versos');
  const rutaArchivo = path.join(carpetaVersos, `mundo_${id}.txt`);

  // paso 4: Creamos la carpeta 'versos' si aún no existe
  if (!fs.existsSync(carpetaVersos)) {
    fs.mkdirSync(carpetaVersos, { recursive: true });
  }

  // paso 5: Si el verso ya existe, lo leemos localmente para ahorrar cuota
  if (fs.existsSync(rutaArchivo)) {
    console.log(`[Verso] El archivo versos/mundo_${id}.txt ya existe. Leyendo localmente...`);
    return fs.readFileSync(rutaArchivo, 'utf-8');
  }

  // paso 6: Leemos la URL, el modelo, la clave y el idioma del verso desde .env
  const apiUrl = process.env.NVIDIA_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
  const modelo = process.env.NVIDIA_TEXT_MODEL || 'llama-3.3-70b-versatile';
  const apiKey = process.env.GROQ_API_KEY || process.env.NVIDIA_API_KEY;
  const idioma = process.env.VERSO_IDIOMA || 'English';

  // paso 7: Construimos los mensajes de sistema y usuario en el idioma configurado
  const mensajes = [
    {
      role: 'system',
      content: `You are an expert poet. Write evocative short verses in ${idioma}, without titles or markdown formatting.`
    },
    {
      role: 'user',
      content: `Write a short verse in ${idioma} (maximum 200 characters) about this imaginary world. World: ${datosMundo.mundo}. Situation: ${datosMundo.situacion}. Feelings to convey: ${datosMundo.sentimientos.join(', ')}.`
    }
  ];

  // paso 8: Realizamos la petición HTTP POST con timeout de 30 segundos
  console.log('[Verso] Generando verso con el modelo de lenguaje...');
  const respuesta = await fetch(apiUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(30000),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: modelo,
      messages: mensajes,
      temperature: 0.7
    })
  });

  // paso 9: Verificamos que la respuesta HTTP sea exitosa
  if (!respuesta.ok) {
    const error = new Error(`Error HTTP ${respuesta.status} al generar el verso.`);
    error.status = respuesta.status;
    error.retryAfter = respuesta.headers.get('retry-after');
    throw error;
  }

  // paso 10: Extraemos el texto y aplicamos el límite máximo de 1500 caracteres
  const datos = await respuesta.json();
  const verso = datos.choices[0].message.content.trim().slice(0, 1500);

  // paso 11: Guardamos el verso en disco y lo retornamos
  fs.writeFileSync(rutaArchivo, verso, 'utf-8');
  console.log(`[Verso] Verso guardado en: versos/mundo_${id}.txt`);

  return verso;
}

// paso 12: Exportamos la función
module.exports = { generarVerso };

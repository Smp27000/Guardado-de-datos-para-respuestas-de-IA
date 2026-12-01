// paso 1: Importamos los módulos nativos fs, path y la librería object-hash
const fs = require('fs');
const path = require('path');
const hash = require('object-hash');

// paso 2: Definimos la ruta de la carpeta donde se guardan los mundos
const carpetaData = path.join(__dirname, '..', 'data');

// paso 3: Función auxiliar para validar exactamente 5 argumentos (situación, mundo y 3 sentimientos)
function validarArgumentos(argumentos) {
  if (argumentos.length !== 5) {
    throw new Error('Debes ingresar exactamente 5 argumentos: situación, mundo y 3 sentimientos.');
  }

  const limpios = argumentos.map((arg) => (typeof arg === 'string' ? arg.trim() : ''));
  if (limpios.some((arg) => arg.length === 0)) {
    throw new Error('Ninguno de los argumentos puede estar vacío o contener solo espacios.');
  }

  const situacion = limpios[0];
  const mundo = limpios[1];
  const sentimientos = limpios.slice(2, 5);

  const sentimientosUnicos = new Set(sentimientos.map((s) => s.toLowerCase()));
  if (sentimientosUnicos.size !== 3) {
    throw new Error('Los 3 sentimientos deben ser distintos entre sí.');
  }

  return { situacion, mundo, sentimientos };
}

// paso 4: Función para crear el objeto del mundo, generar su id y guardarlo en JSON
function crearMundo(argumentos) {
  const { situacion, mundo, sentimientos } = validarArgumentos(argumentos);

  // paso 5: Generamos el hash sin incluir la fecha para mantener idempotencia
  const id = hash({ situacion, mundo, sentimientos }).substring(0, 8);

  if (!fs.existsSync(carpetaData)) {
    fs.mkdirSync(carpetaData, { recursive: true });
  }

  const rutaArchivo = path.join(carpetaData, `mundo_${id}.json`);
  if (fs.existsSync(rutaArchivo)) {
    console.log(`[Mundo] El archivo data/mundo_${id}.json ya existe. Reutilizando...`);
    return leerMundo(id);
  }

  // paso 6: Construimos el objeto del mundo con la fecha de creación
  const datosMundo = {
    id,
    situacion,
    mundo,
    sentimientos,
    creadoEn: new Date().toISOString()
  };

  // paso 7: Guardamos el JSON formateado con sangría de 2 espacios
  fs.writeFileSync(rutaArchivo, JSON.stringify(datosMundo, null, 2));
  console.log(`[Mundo] Guardado correctamente en: data/mundo_${id}.json`);

  return datosMundo;
}

// paso 8: Función para leer el archivo JSON de un mundo desde disco
function leerMundo(id) {
  const rutaArchivo = path.join(carpetaData, `mundo_${id}.json`);
  if (!fs.existsSync(rutaArchivo)) {
    throw new Error(`No se encontró el archivo data/mundo_${id}.json.`);
  }

  const contenido = fs.readFileSync(rutaArchivo, 'utf-8');
  return JSON.parse(contenido);
}

// paso 9: Exportamos las funciones requeridas por el taller
module.exports = { crearMundo, leerMundo };

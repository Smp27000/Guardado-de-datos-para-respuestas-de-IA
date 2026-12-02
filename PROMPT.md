# Registro de Uso de Inteligencia Artificial (PROMPT.md)

### A. Declaración
**Usé IA: sí**

---

### B. Herramienta y modelo
- **Herramienta:** Antigravity (Google DeepMind)
- **Modelo:** Gemini 3.8 Flash (Low)

---

### C. Prompt inicial completo (literal)

```text
Hola. Quiero que seas mi instructor de Node.js. Soy aprendiz del SENA y estoy empezando, así que explícame con palabras sencillas.

Vamos a corregir mi proyecto de consola "versos-ia", en la rama en la que estoy. Primero lee mi código, cuéntame en pocas líneas qué vas a cambiar y espera mi visto bueno. No cambies de rama, no hagas commit ni push y no publiques el paquete.

Qué debe hacer

Se ejecuta así: node src/index.js "situación" "mundo" "sentimiento1" "sentimiento2" "sentimiento3"

Guarda esos datos en data/mundo_<id>.json.
Vuelve a leer ese JSON y se lo envía a Groq para que escriba un verso corto. Lo guarda en versos/mundo_<id>.txt.
Envía ese verso al modelo de voz de Groq y guarda el audio en audios/mundo_<id>.wav.

Antes eran 5 colores y se generaban imágenes. Ahora son 3 sentimientos y se genera audio: quita todo lo de imágenes. Usa únicamente Groq, con una sola clave.

Lo que sé

process.argv, require, fs (writeFileSync, readFileSync, existsSync, mkdirSync), path, npm (init, install, scripts), object-hash, .env con process.loadEnvFile, async/await con try/catch y fetch.

Para las correcciones puedes usar además AbortSignal.timeout, respuesta.ok, respuesta.status, respuesta.json(), respuesta.arrayBuffer(), Buffer, process.exitCode y new Date(). Explícamelos cuando aparezcan. No uses nada más: ni dotenv, axios, el SDK de Groq, readline, commander, librerías de audio o frameworks.

Carpetas

versos-ia/ ├── src/ │ ├── index.js # orquesta los pasos 1 a 3 │ ├── mundo.js # valida los argumentos, crea el objeto y lo guarda o lee (JSON) │ ├── verso.js # consulta al modelo de lenguaje (fetch) y devuelve el verso │ └── voz.js # consulta al modelo de voz (fetch) y devuelve los bytes del audio ├── .env # tus claves (NO va a Git) ├── .env.example ├── .gitignore ├── package.json └── README.md

Cada archivo
mundo.js: crearMundo(argumentos) valida y crea el objeto; guardarMundo(mundo) lo guarda y devuelve la ruta; leerMundo(ruta) lo lee. La validación y el id van en funciones pequeñas separadas.
verso.js: describirMundo(mundo) devuelve el verso.
voz.js: generarVoz(verso) devuelve los bytes del audio.
index.js: llama a los demás en orden, guarda el .txt y el .wav y maneja los errores.
Validaciones y datos
Deben llegar exactamente 5 argumentos, ninguno vacío ni con solo espacios.
Los 3 sentimientos deben ser distintos (sin importar mayúsculas ni espacios).
Todo se valida antes de crear archivos o llamar a Groq.
El JSON lleva: id, fecha, situacion, mundo y sentimientos (lista).
El id es la fecha (AAAAMMDD), un guion y 8 caracteres de object-hash calculado con situación, mundo y sentimientos. Así, el mismo comando el mismo día reutiliza los archivos.
Conexión con Groq

Las dos peticiones son POST, con Authorization: Bearer <GROQ_API_KEY> y Content-Type: application/json.

Verso:

Envía model, dos mensajes, reasoning_effort "low", include_reasoning false y max_completion_tokens 1024.
Mensaje system: eres un escritor; responde en español con un solo verso de máximo 180 caracteres, sin títulos, comillas ni explicaciones.
Mensaje user: los datos leídos del JSON.
El resultado está en choices[0].message.content. Quítale espacios con trim. Si está vacío o pasa de 200 caracteres, muestra un error; no lo recortes.
Tiempo límite: 30 segundos.

Voz:

Envía model, input (el verso completo), voice y response_format "wav".
El modelo acepta máximo 200 caracteres.
La respuesta son bytes: usa arrayBuffer y Buffer.
Antes de guardar, revisa que la respuesta sea correcta, que pese más de 44 bytes, que los bytes 0 a 4 digan "RIFF" y que los bytes 8 a 12 digan "WAVE".
Tiempo límite: 60 segundos.
.env.example

GROQ_API_KEY= GROQ_TEXT_URL=https://api.groq.com/openai/v1/chat/completions GROQ_TEXT_MODEL=openai/gpt-oss-20b GROQ_TTS_URL=https://api.groq.com/openai/v1/audio/speech GROQ_TTS_MODEL=canopylabs/orpheus-v1-english GROQ_TTS_VOICE=hannah

Las URL, los modelos, la voz y la clave se leen del .env. Si falta algo, dime qué falta. Nunca muestres mi clave ni me pidas pegarla en el chat.

Ten presente que el modelo de voz está pensado para inglés. El verso se mantiene en español y yo escucharé el audio para revisar cómo suena. No cambies el idioma ni el servicio sin preguntarme.

Errores y ahorro de cuota
Si el .txt ya existe, úsalo y no pidas otro verso. Si el .wav ya existe, no pidas otro audio. Avísame cuando reutilices algo.
Revisa respuesta.ok antes de leer la respuesta.
Muestra mensajes claros en español que digan en qué paso falló, sin textos técnicos. Diferencia: 400 (datos incorrectos o modelo sin habilitar), 401 (clave inválida), 403 (sin permiso), 404 (URL o modelo incorrecto), 429 (límite alcanzado), 500 o más (falla del servicio), tiempo agotado y falta de conexión. Para otros, muestra el número.
Si algo falla, detén el proceso y usa process.exitCode = 1 en todos los casos.
Entrega
package.json con name, version, description, keywords, author (pregúntame mi nombre), license, main, engines (node >= 20.12), scripts, files y object-hash como única dependencia. Comprueba que funcione con require.
.gitignore con .env y node_modules/.
Ejecuta npm publish --dry-run, revisa que no aparezca .env y anota en el README el resultado y la conclusión.
README en español: instalación, configuración, uso, estructura, errores comunes y evidencia.
Evidencia real: una ejecución correcta con sus tres archivos, una repetición que reutilice, un error de validación y un error de Groq con su código de salida. No inventes resultados; si no puedes ejecutar algo, dime cómo hacerlo.
Lo que dijo mi instructor (hay que corregirlo todo)

Algunas observaciones son de la versión con imágenes y colores; aplícalas a la versión nueva.

Faltaban crearMundo y leerMundo, las validaciones y la fecha en el id.
No se releía el JSON; había un solo mensaje y un límite contradictorio; faltaban timeout, revisión de ok y límite de longitud; URL y modelo estaban fijos.
No había timeout ni validación de bytes, se recortaba el texto y no entregué evidencia.
No se respetaban los nombres de las funciones y un módulo mezclaba tareas.
Faltaban description, keywords, author y el experimento dry-run.
Los errores eran técnicos, sin clasificar y sin exitCode 1; se debe conservar la reutilización de archivos.
Cómo me vas a ayudar

Cuando apruebe el plan, dame un archivo a la vez y espera a que diga "siguiente". Usa código simple, con comentarios en español numerados ("paso 1", "paso 2"...) y explica cada bloque en 2 líneas. Al final, muéstrame cómo comprobar cada corrección.
```

---

### D. Prompts siguientes

#### 1. Segundo prompt: Implementación del manejo de errores y mensajes por pasos
- **Prompt:** `quiero que me hagas un manejo de errores: index.js ejecuta los tres pasos en orden dentro de una función async main() con try / catch. Cada paso muestra un mensaje que empieza con Paso N: en español...`
- **Respuesta de la IA:** Implementó `obtenerMensajeError(error)` en `src/index.js` para mapear códigos HTTP (`400`, `401`, `403`, `404`, `410`, `402`, `429`, `500+`), `TypeError` y `TimeoutError` a mensajes claros en español, asignando `process.exitCode = 1`.
- **Qué hice con la respuesta:** Probé el flujo con argumentos inválidos y con peticiones a la API para verificar que mostrara los mensajes en español y conservara los archivos parciales de los pasos anteriores.

#### 2. Tercer prompt: Cambio del modelo de voz a Groq Orpheus V1 English
- **Prompt:** `para el modelo de IA de voz cambialo y adaptalo a ... Opción A — Groq · Orpheus V1 English (usa la misma clave de Groq; solo inglés)...`
- **Respuesta de la IA:** Actualizó `src/voz.js` para enviar un `POST` a `https://api.groq.com/openai/v1/audio/speech` con `canopylabs/orpheus-v1-english`, `voice: "hannah"`, `response_format: "wav"` y límite de 200 caracteres, leyendo los bytes con `arrayBuffer()` y `Buffer.from()`.
- **Qué hice con la respuesta:** Revisé que las cabeceras, el formato `.wav` y la variable `VERSO_IDIOMA` estuvieran configurados en `.env.example` y `.env`.

#### 3. Cuarto prompt: Diagnóstico de error 410 en el modelo de texto y migración a Groq
- **Prompt:** `Error: El modelo o la URL no existen. Revisa tu configuración... me va a arreglar esto...`
- **Respuesta de la IA:** Consultó directamente el endpoint de NVIDIA y comprobó que devolvía `410 Gone` porque el modelo anterior había llegado a su fin de vida; luego consultó `/openai/v1/models` en Groq y configuró `openai/gpt-oss-20b` en `src/verso.js` usando la misma `GROQ_API_KEY`.
- **Qué hice con la respuesta:** Generé una nueva clave de Groq, la agregué al `.env` y verifiqué que el Paso 1 (`data/mundo_1264f12c.json`) y el Paso 2 (`versos/mundo_1264f12c.txt`) se ejecutaran correctamente.

---

### E. Cambios realizados sobre lo entregado por la IA

1. **Cambio de temática y salida:** Se reemplazó la lógica de 5 colores e imágenes (`src/texto.js` y `src/imagen.js`) por 3 sentimientos distintos, generación de versos (`src/verso.js`) y síntesis de voz en `.wav` (`src/voz.js`).
2. **Validaciones estrictas en `src/mundo.js`:** Se separó la validación de exactamente 5 argumentos (ninguno vacío ni con solo espacios) y 3 sentimientos distintos sin importar mayúsculas, exportando `crearMundo` y `leerMundo`.
3. **Unificación en Groq y configuración por `.env`:** Se eliminó la dependencia de múltiples claves y URLs fijas, leyendo `GROQ_API_KEY`, URLs, modelos, voz e idioma desde `.env` con `process.loadEnvFile()`.

---

### F. Línea de código que no entendía y su explicación

```javascript
const bufferAudio = Buffer.from(arrayBuffer);
```

**Explicación con mis palabras:**  
La API de voz de Groq no devuelve un texto JSON, sino los bytes binarios del audio `.wav` directamente. `respuesta.arrayBuffer()` descarga esos bytes en memoria como un arreglo binario genérico de JavaScript, y `Buffer.from(arrayBuffer)` lo convierte al formato `Buffer` nativo de Node.js para poder guardarlo en el disco duro con `fs.writeFileSync` como un archivo `.wav` reproducible.

---

### G. Error presentado y cómo se resolvió

- **Mensaje de error:**  
  `Error: El servicio rechazó la petición. Revisa el modelo, la voz o que el verso no supere los 200 caracteres.` (HTTP `400` con código `model_terms_required`).

- **Cómo se resolvió:**  
  Al inspeccionar la respuesta de Groq en el Paso 3, el servidor indicaba que el modelo `canopylabs/orpheus-v1-english` requiere aceptar sus términos de uso en la consola web de Groq (`https://console.groq.com/playground?model=canopylabs%2Forpheus-v1-english`). Se resolvió ingresando con la cuenta dueña de la `GROQ_API_KEY` para habilitar el modelo y volver a ejecutar el programa.

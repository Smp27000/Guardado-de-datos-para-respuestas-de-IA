# Preguntas de Reflexión - Taller "versos-ia"

### 1. ¿Por qué el id se calcula sin la fecha? ¿Qué pasaría si la incluyeras?
Porque el hash debe ser **determinista e idempotente**: los mismos parámetros (situación, mundo y 3 sentimientos) siempre deben generar el mismo `id` para reutilizar los archivos ya creados en caché. Si incluyéramos la fecha, como cambia cada milisegundo, el `id` siempre sería distinto y el programa volvería a llamar a las APIs innecesariamente en cada ejecución.

---

### 2. ¿Por qué el idioma del verso debe coincidir con el idioma de la voz?
Porque los modelos de síntesis de voz (TTS) aplican las reglas fonéticas y de pronunciación del idioma para el que fueron configurados. Si se envía un verso en español a una voz configurada en inglés, la voz leerá las palabras españolas con fonética inglesa (por ejemplo, pronunciando la "j", la "ñ" o las vocales de forma antinatural), perdiendo ritmo, acentuación y claridad.

---

### 3. ¿Qué diferencia hay entre una respuesta JSON de texto y una respuesta con los bytes de un audio? ¿Qué es base64?
Una respuesta JSON viaja como texto estructurado legible (caracteres Unicode), mientras que un audio `.mp3` son datos binarios puros (bytes que representan frecuencias de sonido comprimidas). **Base64** es un método de codificación que transforma esos bytes binarios en caracteres alfanuméricos seguros para poder viajar dentro de un JSON o una URL sin corromperse.

---

### 4. ¿Qué pasaría si guardas el audio con 'utf-8'? ¿Por qué?
El archivo `.mp3` se corrompería y no podría reproducirse. La codificación `utf-8` intenta interpretar bytes binarios arbitrarios como caracteres de texto válidos y reemplaza cualquier secuencia que no exista en Unicode, destruyendo las cabeceras y los frames binarios del audio.

---

### 5. ¿Qué pasos consumen cuota gratuita y cómo evitaste repetirlos?
Consumen cuota las llamadas HTTP a la API de NVIDIA para generar el verso (`chat/completions`) y la petición a Pollinations.ai para sintetizar el audio (`openai-audio`). Se evitaron comprobando con `fs.existsSync` si `data/mundo_<id>.json`, `versos/mundo_<id>.txt` o `audios/mundo_<id>.mp3` ya existen en disco; si existen, se leen localmente o se omite la llamada a la red.

---

### 6. Si usaste IA: ¿qué fue lo más difícil de pedirle y qué parte tuviste que corregir tú?
Lo más difícil fue lograr que respetara exactamente la estructura modular del taller (`crearMundo`, `leerMundo`, `generarVerso`, `generarVoz`), las validaciones estrictas de argumentos (cantidad exacta, espacios vacíos y sentimientos distintos) y el manejo limpio de errores sin `process.exit(1)` abruptos. Tuve que corregir las validaciones, el mapeo de errores con `process.exitCode = 1`, la relectura del JSON desde disco y la configuración de URLs/modelos desde `.env`.

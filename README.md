# versos-ia

Programa de consola en **Node.js** que recibe una situación, un mundo imaginario y 3 sentimientos distintos por parámetros, genera un identificador único (hash), guarda los datos en JSON, solicita un verso poético (80–120 palabras) a un modelo de lenguaje y lo convierte en un archivo de audio `.mp3`.

---

## Requisitos Previos

- **Node.js** (versión 20.6.0 o superior para soporte nativo de `process.loadEnvFile`, `fetch` y `AbortSignal.timeout`).
- Una API Key gratuita de [NVIDIA Build](https://build.nvidia.com/).

---

## Configuración e Instalación

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Configurar las variables de entorno**:
   Copia `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```
   *(En Windows PowerShell: `Copy-Item .env.example .env`)*

3. Abre `.env` y coloca tu clave `NVIDIA_API_KEY`:
   ```env
   NVIDIA_API_KEY=tu_api_key_de_nvidia_aqui
   ```

---

## Uso del Programa

Se deben pasar **5 argumentos exactos**:
1. **Situación** (entre comillas).
2. **Mundo** (entre comillas).
3. **3 sentimientos distintos** (separados por espacios).

### Ejemplo de comando:
```bash
npm start -- "Una tormenta eléctrica amenaza la ciudad flotante" "Aerópolis, un archipiélago de islas que flotan sobre las nubes" asombro melancolia esperanza
```

---

## Estructura del Proyecto

```text
versos-ia/
├── src/
│   ├── index.js     # orquesta los pasos 1 a 3
│   ├── mundo.js     # valida los argumentos, crea el objeto y lo guarda o lee (JSON)
│   ├── verso.js     # consulta al modelo de lenguaje (fetch) y devuelve el verso
│   └── voz.js       # consulta al modelo de voz (fetch) y devuelve los bytes del audio
├── .env             # tus claves (NO va a Git)
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Servicios Utilizados

1. **Modelo de Lenguaje (Verso)**:
   - **Modelo:** `meta/llama-3.2-90b-vision-instruct`
   - **Endpoint:** `https://integrate.api.nvidia.com/v1/chat/completions`
   - **Enlace:** [NVIDIA Build](https://build.nvidia.com/meta/llama-3.2-90b-vision-instruct)

2. **Modelo de Voz (Audio)**:
   - **Servicio:** `Pollinations.ai` (`openai-audio`)
   - **Endpoint:** `https://text.pollinations.ai/<TEXTO>?model=openai-audio&voice=alloy`
   - **Enlace:** [Pollinations.ai](https://pollinations.ai/)

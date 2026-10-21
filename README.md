# Gemini TTS Playground

App demo en Angular 22 para mostrar la API de texto a voz de Gemini (el endpoint `v1beta/interactions`) en una charla.

## Cómo correrla

```bash
npm install
npm start
```

Abre http://localhost:4200 y pulsa **Hablar**.

## API key

Consigue una key en https://aistudio.google.com/apikey. Hay dos formas de dársela a la app:

1. **Variable de entorno.** Copia `.env.example` a `.env` y define `GEMINI_API_KEY`, o expórtala en tu shell. `npm start` y `npm run build` ejecutan primero `scripts/set-env.mjs`, que escribe la key en `src/environments/environment.ts`. La variable del shell gana sobre `.env`. Ese archivo y `.env` están en `.gitignore`.
2. **La caja de texto.** Lo que pegues en la caja de API key arriba a la derecha sobreescribe la key de entorno y se guarda en el `localStorage` de este navegador. Vacía la caja para volver a la key de entorno.

La etiqueta junto a la caja indica cuál se está usando. En ambos casos la key termina en el navegador y cada petición va directo a `generativelanguage.googleapis.com`. Para un demo en vivo está bien; en producción la key va en un servidor.

## Qué muestra el demo

- **Una voz**: un texto, una de las 30 voces predefinidas, una anotación `style` para la entonación y etiquetas inline como `<laugh>` o `<short pause>`. Cada tarjeta de voz tiene un botón ▶ que reproduce una muestra corta.
- **Conversación**: dos hablantes con nombre y voz propia, una lista de turnos con estilo opcional por turno, enviados en una sola petición con `mode: "conversational"`.
- **Cuerpo de la petición**: cada panel tiene una vista plegable del JSON exacto que se envía, con botón de copiar, para enseñar la forma de la API en el escenario.
- **Resultados**: cada clip aparece con reproductor, latencia, duración, tamaño, frecuencia de muestreo y modelo, además de descarga en WAV.
- **Streaming**: un interruptor envía `stream: true` y reproduce los fragmentos PCM de 16 bits con la Web Audio API conforme llegan.

Las etiquetas inline (`<laugh>`, `<short pause>`, etc.) se mantienen en inglés porque es lo que la documentación recomienda incluso para textos en otros idiomas.

## Dónde está el código

| Archivo | Propósito |
| --- | --- |
| `src/app/core/gemini-tts.service.ts` | Construye las peticiones, llama a la API y parsea respuestas unarias y en streaming |
| `src/app/core/audio.utils.ts` | Decodificación base64, envoltura WAV para PCM crudo, reproductor de streaming sin cortes |
| `src/app/core/catalog.ts` | Modelos, voces, presets y etiquetas expresivas |
| `scripts/set-env.mjs` | Convierte `GEMINI_API_KEY` en `src/environments/environment.ts` antes de start/build |
| `src/app/features/` | Los componentes de una voz, conversación, resultados y vista previa de la petición |

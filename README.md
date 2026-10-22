# Gemini TTS Playground

App demo en Angular 22 para mostrar la API de texto a voz de Gemini (el endpoint `v1beta/interactions`) en una charla.

## Cómo correrla

```bash
npm install
npm start
```

Abre http://localhost:4200. La ruta por defecto es `/tutorial`, con la presentación de la charla; el demo interactivo está en `/playground`.

## La presentación

Las diapositivas viven en `deck/slides.md` y se escriben en markdown con [slide.ng](https://slide-ng.dev/), un port de Slidev a Angular. El tema está extraído en `deck/theme/` y lleva la capa de marca DevFest 2026 al final de `deck/theme/styles/index.css`.

- `npm run deck:dev` abre el deck con recarga en vivo en http://localhost:4230, con vista de presentador y notas.
- `npm run deck:build` genera el sitio estático en `public/deck/` con base `/deck/`. `npm start` y `npm run build` lo ejecutan solos, así que la ruta `/tutorial` siempre muestra la última versión.

Dentro de la presentación: flechas para navegar, `o` para la vista general, `f` para pantalla completa. El último comentario HTML de cada diapositiva es la nota del presentador.

## API key

Consigue una key en https://aistudio.google.com/apikey (empiezan por `AIza`). Hay dos formas de dársela a la app:

1. **Variable de entorno.** Copia `.env.example` a `.env` y define `GEMINI_API_KEY`, o expórtala en tu shell. `npm start` y `npm run build` ejecutan primero `scripts/set-env.mjs`, que escribe la key en `src/environments/environment.ts` y avisa si el formato no parece de AI Studio. La variable del shell gana sobre `.env`. Ese archivo y `.env` están en `.gitignore`. Si cambias la key tienes que reiniciar `npm start`.
2. **La caja de API key** en el playground. Lo que pegues ahí sobreescribe la de entorno y se guarda en el `localStorage` de este navegador. Vacía la caja para volver a la de entorno.

Con cada cambio la app hace una petición ligera a `/v1beta/models` para comprobar la key efectiva, y la etiqueta junto a la caja dice si es válida, de dónde viene, y el motivo si Google la rechaza. En ambos casos la key termina en el navegador y cada petición va directo a `generativelanguage.googleapis.com`. Para un demo en vivo está bien; en producción la key va en un servidor.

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
| `deck/slides.md` | La presentación de la charla, en markdown |
| `deck/theme/` | Tema de slide.ng con la capa de marca DevFest |
| `src/app/features/tutorial.ts` | Ruta `/tutorial`: muestra el deck compilado en un iframe |
| `src/app/features/playground.ts` | Ruta `/playground`: el demo interactivo |
| `src/app/features/` | Una voz, conversación, resultados y vista previa de la petición |

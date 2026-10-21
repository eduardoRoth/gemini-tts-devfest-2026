# Gemini TTS Playground

An Angular 22 demo app for showcasing the Gemini text-to-speech API (the `v1beta/interactions` endpoint) in a talk.

## Run it

```bash
npm install
npm start
```

Open http://localhost:4200 and press **Speak**.

## API key

Get a key at https://aistudio.google.com/apikey. There are two ways to give it to the app:

1. **Environment variable.** Copy `.env.example` to `.env` and set `GEMINI_API_KEY`, or export it in your shell. `npm start` and `npm run build` run `scripts/set-env.mjs` first, which writes the key into `src/environments/environment.ts`. The shell variable wins over `.env`. That file and `.env` are git-ignored.
2. **The input box.** Whatever you paste into the API key box at the top right overrides the env key and is kept in this browser's `localStorage`. Clear the box to fall back to the env key.

The label next to the box tells you which one is in use. Either way the key ends up in the browser and every request goes straight to `generativelanguage.googleapis.com`. That is fine for a live demo and wrong for production, where the key belongs on a server.

## What the demo shows

- **Single voice** – one transcript, one of the 30 prebuilt voices, a `style` annotation for delivery, and inline tags such as `<laugh>` or `<short pause>`. Each voice card has a ▶ button that plays a short sample.
- **Conversation** – two named speakers with their own voices, a list of turns with optional per-turn style, sent in one request with `mode: "conversational"`.
- **Request body** – every panel has a collapsible view of the exact JSON that gets posted, with a copy button, so you can show the API shape on stage.
- **Output** – each clip appears with an audio player, latency, duration, size, sample rate and model, plus a WAV download.
- **Streaming** – a toggle sends `stream: true` and plays raw 16-bit PCM chunks through the Web Audio API as they arrive.

## Where the code is

| File | Purpose |
| --- | --- |
| `src/app/core/gemini-tts.service.ts` | Builds request bodies, calls the API, parses unary and streaming responses |
| `src/app/core/audio.utils.ts` | Base64 decoding, WAV wrapping for raw PCM, gap-free streaming player |
| `src/app/core/catalog.ts` | Models, voices, presets and expressive tags |
| `scripts/set-env.mjs` | Turns `GEMINI_API_KEY` into `src/environments/environment.ts` before start/build |
| `src/app/features/` | The single-voice, conversation, results and request-preview components |

# Gemini TTS Playground

An Angular 22 demo app for showcasing the Gemini text-to-speech API (the `v1beta/interactions` endpoint) in a talk.

## Run it

```bash
npm install
npm start
```

Open http://localhost:4200, paste a Gemini API key from https://aistudio.google.com/apikey in the top-right box, and press **Speak**.

The key lives only in this browser's `localStorage` and every request goes straight from the browser to `generativelanguage.googleapis.com`. That is fine for a live demo and wrong for production, where the key belongs on a server.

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
| `src/app/features/` | The single-voice, conversation, results and request-preview components |

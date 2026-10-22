import { Injectable, inject, signal } from '@angular/core';
import { GeminiTtsService, SpeechTurn } from './gemini-tts.service';
import { VOICES } from './catalog';
import { describeApiError } from './api-error';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
/** Text model used to read a story or listen to the user. The TTS models only speak. */
export const TEXT_MODEL = 'gemini-3.8-flash';

const VOICE_NAMES = VOICES.map((v) => v.name);
const VOICE_CATALOG = VOICES.map((v) => `- ${v.name}: voz ${v.timbre}, ${v.character.toLowerCase()}. ${v.note}`).join('\n');

/** What Gemini decides for a pasted story: one narrator or a two-speaker dialogue. */
export interface SpeechPlan {
  mode: 'single' | 'multi';
  title: string;
  speakers: { name: string; voice: string }[];
  turns: SpeechTurn[];
  rationale: string;
}

/** What Gemini answers to a spoken message. */
export interface ChatReply {
  transcript: string;
  reply: string;
  voice: string;
  style: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  voice?: string;
  style?: string;
}

interface Step {
  type: 'user_input' | 'model_output';
  content: ({ type: 'text'; text: string } | { type: 'audio'; data: string; mime_type: string })[];
}

const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    mode: { type: 'string', enum: ['single', 'multi'] },
    title: { type: 'string', description: 'Título corto, 3 a 6 palabras' },
    rationale: { type: 'string', description: 'Una frase explicando por qué elegiste ese modo y esas voces' },
    speakers: {
      type: 'array',
      minItems: 1,
      maxItems: 2,
      items: {
        type: 'object',
        properties: { name: { type: 'string' }, voice: { type: 'string', enum: VOICE_NAMES } },
        required: ['name', 'voice'],
      },
    },
    turns: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        properties: {
          speaker: { type: 'string', description: 'Nombre de uno de los speakers' },
          text: { type: 'string', description: 'Lo que se dice, tal cual se leerá. Puede llevar etiquetas como <laugh> o <short pause>.' },
          style: { type: 'string', description: 'Cómo se dice: emoción, ritmo, volumen o rol, en español' },
        },
        required: ['speaker', 'text', 'style'],
      },
    },
  },
  required: ['mode', 'title', 'rationale', 'speakers', 'turns'],
};

const REPLY_SCHEMA = {
  type: 'object',
  properties: {
    transcript: { type: 'string', description: 'Transcripción literal de lo que dijo la persona' },
    reply: { type: 'string', description: 'Tu respuesta hablada, 1 a 3 frases, lista para leerse en voz alta' },
    voice: { type: 'string', enum: VOICE_NAMES },
    style: { type: 'string', description: 'Cómo decir la respuesta: emoción, ritmo, volumen o rol, en español' },
  },
  required: ['transcript', 'reply', 'voice', 'style'],
};

@Injectable({ providedIn: 'root' })
export class GeminiTextService {
  private readonly tts = inject(GeminiTtsService);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  /** Last request sent to the text model, for the request preview. */
  readonly lastRequest = signal<unknown>(null);

  /** Read a story or situation and turn it into a speech plan. */
  async interpret(text: string, opts: { voice: string | null; random: boolean }): Promise<SpeechPlan | null> {
    const voiceRule = opts.random || !opts.voice
      ? 'Elige tú las voces. En diálogos, usa dos voces de distinto timbre para que se distingan.'
      : `Usa la voz "${opts.voice}" para el narrador o para el primer hablante. Si hay segundo hablante, elige tú una voz de timbre distinto.`;
    const body = {
      model: TEXT_MODEL,
      system_instruction: `Eres un director de doblaje. Recibes un texto (una historia, una escena, un mensaje, lo que sea) y decides cómo debe sonar leído en voz alta con Gemini TTS.

Reglas:
- Si el texto es un diálogo entre dos personas, o se puede contar mejor como diálogo, usa mode "multi" con exactamente dos speakers. Si no, usa "single" con un solo speaker llamado "Narrador" (o el nombre del personaje si habla en primera persona).
- Reparte el texto en turnos cortos. Cada turno lleva un style en español que describa la emoción, ritmo o volumen con el que se dice.
- El campo text se lee tal cual: no pongas acotaciones entre paréntesis. Para pausas, risas o suspiros usa etiquetas inline en inglés: <short pause>, <long pause>, <laugh>, <chuckle>, <gasp>, <sigh>, <breath>.
- Conserva el idioma del texto original. No inventes contenido nuevo; adapta y reparte el que te dan.
- ${voiceRule}

Catálogo de voces:
${VOICE_CATALOG}`,
      input: [{ type: 'user_input', content: [{ type: 'text', text }] }],
      response_format: { type: 'text', mime_type: 'application/json', schema: PLAN_SCHEMA },
      generation_config: { thinking_level: 'low' },
    };
    const json = await this.call<SpeechPlan>(body);
    if (!json) return null;
    // Guard against a plan whose turns name an unknown speaker.
    const names = new Set(json.speakers.map((s) => s.name));
    json.turns = json.turns.map((t) => (t.speaker && names.has(t.speaker) ? t : { ...t, speaker: json.speakers[0].name }));
    if (json.mode === 'multi' && json.speakers.length < 2) json.mode = 'single';
    return json;
  }

  /** Listen to a recorded message, transcribe it and answer it. */
  async chat(
    audio: { base64: string; mime: string },
    history: ChatMessage[],
    opts: { voice: string | null; random: boolean },
  ): Promise<ChatReply | null> {
    const voiceRule = opts.random || !opts.voice
      ? 'Elige la voz que mejor pegue con tu respuesta y con la conversación; puedes cambiarla entre turnos si tiene sentido.'
      : `Responde siempre con la voz "${opts.voice}".`;
    const steps: Step[] = history.map((m) =>
      m.role === 'user'
        ? { type: 'user_input', content: [{ type: 'text', text: m.text }] }
        : { type: 'model_output', content: [{ type: 'text', text: m.text }] },
    );
    steps.push({
      type: 'user_input',
      content: [
        { type: 'audio', data: audio.base64, mime_type: audio.mime },
        { type: 'text', text: 'Transcribe lo que dije y respóndeme.' },
      ],
    });
    const body = {
      model: TEXT_MODEL,
      system_instruction: `Eres una asistente de voz simpática en una charla de DevFest Monterrey sobre la API de texto a voz de Gemini. Hablas en español mexicano, con naturalidad y frases cortas, porque tu respuesta se va a leer en voz alta.

Reglas:
- transcript: transcribe literalmente lo que dijo la persona en el audio.
- reply: contesta en 1 a 3 frases. Sin markdown, sin listas, sin emojis. Puedes usar etiquetas inline en inglés como <chuckle> o <short pause> si suman.
- style: describe en español cómo decir la respuesta (emoción, ritmo, volumen).
- ${voiceRule}

Catálogo de voces:
${VOICE_CATALOG}`,
      input: steps,
      response_format: { type: 'text', mime_type: 'application/json', schema: REPLY_SCHEMA },
      generation_config: { thinking_level: 'minimal' },
    };
    return this.call<ChatReply>(body, { redactAudio: true });
  }

  private async call<T>(body: unknown, opts: { redactAudio?: boolean } = {}): Promise<T | null> {
    if (!this.tts.apiKey()) {
      this.error.set('No hay API key. Define GEMINI_API_KEY en .env o pega una en la caja de API key.');
      return null;
    }
    this.busy.set(true);
    this.error.set(null);
    this.lastRequest.set(opts.redactAudio ? redact(body) : body);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.tts.apiKey() },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(await describeApiError(res));
      const json = await res.json();
      const text = lastText(json);
      if (!text) throw new Error('El modelo no devolvió texto.');
      return JSON.parse(text) as T;
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      this.busy.set(false);
    }
  }
}

/** The answer lives in steps[].content[] as a text item; take the last one. Also honours output_text if present. */
function lastText(json: unknown): string | null {
  const o = json as Record<string, unknown>;
  if (typeof o?.['output_text'] === 'string') return o['output_text'] as string;
  let found: string | null = null;
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    const r = node as Record<string, unknown>;
    if (r['type'] === 'text' && typeof r['text'] === 'string' && r['thought'] !== true) found = r['text'] as string;
    Object.values(r).forEach(walk);
  };
  walk(json);
  return found;
}

/** Replace inline audio with a placeholder so the request preview stays readable. */
function redact(body: unknown): unknown {
  return JSON.parse(
    JSON.stringify(body, (k, v) => (k === 'data' && typeof v === 'string' && v.length > 200 ? `<base64 · ${Math.round(v.length * 0.75 / 1024)} KB>` : v)),
  );
}

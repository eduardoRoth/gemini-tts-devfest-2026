import { Injectable, computed, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { base64ToBytes, PcmStreamPlayer, pcm16ToWav, toWavBlob } from './audio.utils';
import { describeApiError } from './api-error';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const MODELS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const STORAGE_KEY = 'gemini-tts-demo.apiKey';

export interface SpeechTurn {
  speaker?: string;
  text: string;
  style?: string;
}

export interface SingleSpeakerRequest {
  model: string;
  text: string;
  style?: string;
  voice: string;
}

export interface MultiSpeakerRequest {
  model: string;
  speakers: { speaker: string; voice: string }[];
  turns: SpeechTurn[];
}

export interface TtsResult {
  id: string;
  kind: 'single' | 'multi';
  label: string;
  model: string;
  blob: Blob;
  url: string;
  mime: string;
  sampleRate: number;
  seconds: number;
  bytes: number;
  latencyMs: number;
  streamed: boolean;
  /** For streamed clips: chunks received and time to the first one. */
  streamInfo?: { chunks: number; firstChunkMs: number };
  request: unknown;
  createdAt: Date;
}

export interface InteractionsBody {
  model: string;
  input: { type: 'user_input'; content: ContentItem[] }[];
  response_format: { type: 'audio'; mime_type?: string };
  generation_config: { speech_config: unknown };
  stream?: boolean;
}

interface ContentItem {
  type: 'text';
  text: string;
  annotations?: { type: 'speech_metadata'; speaker?: string; style?: string }[];
}

@Injectable({ providedIn: 'root' })
export class GeminiTtsService {
  /** Key baked in at build time from GEMINI_API_KEY (see scripts/set-env.mjs). */
  readonly envKey = environment.geminiApiKey;
  /** Key typed into the UI. Persisted in localStorage; empty means "use the env key". */
  readonly overrideKey = signal<string>(localStorage.getItem(STORAGE_KEY) ?? '');
  /** Effective key: the UI override wins, otherwise the env key. */
  readonly apiKey = computed(() => this.overrideKey() || this.envKey);
  readonly keySource = computed<'input' | 'env' | 'none'>(() =>
    this.overrideKey() ? 'input' : this.envKey ? 'env' : 'none',
  );
  /** Result of a cheap GET /models that proves the effective key works before the demo starts. */
  readonly keyState = signal<'missing' | 'checking' | 'valid' | 'invalid'>('missing');
  readonly keyError = signal<string | null>(null);

  constructor() {
    void this.validateKey();
  }

  setApiKey(key: string): void {
    const k = key.trim();
    this.overrideKey.set(k);
    if (k) localStorage.setItem(STORAGE_KEY, k);
    else localStorage.removeItem(STORAGE_KEY);
    void this.validateKey();
  }

  async validateKey(): Promise<void> {
    const key = this.apiKey();
    if (!key) {
      this.keyState.set('missing');
      this.keyError.set(null);
      return;
    }
    this.keyState.set('checking');
    try {
      const res = await fetch(`${MODELS_ENDPOINT}?pageSize=1`, { headers: { 'x-goog-api-key': key } });
      if (key !== this.apiKey()) return; // the key changed while we waited
      if (res.ok) {
        this.keyState.set('valid');
        this.keyError.set(null);
      } else {
        this.keyState.set('invalid');
        this.keyError.set(await describeApiError(res));
      }
    } catch (e) {
      this.keyState.set('invalid');
      this.keyError.set(e instanceof Error ? e.message : String(e));
    }
  }
  readonly history = signal<TtsResult[]>([]);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  /** True while a panel has its streaming toggle on, so the results panel can say what will happen. */
  readonly streamArmed = signal(false);
  /** Progress text while streaming (chunks received, seconds buffered). */
  readonly streamStatus = signal<string | null>(null);

  /** Add a clip produced elsewhere (e.g. a Live API turn) to the results history. */
  addClip(clip: { kind: 'single' | 'multi'; label: string; blob: Blob; mime: string; sampleRate: number; seconds: number; latencyMs: number; model: string; request: unknown }): TtsResult {
    const result: TtsResult = {
      id: crypto.randomUUID(),
      kind: clip.kind,
      label: clip.label,
      model: clip.model,
      blob: clip.blob,
      url: URL.createObjectURL(clip.blob),
      mime: clip.mime,
      sampleRate: clip.sampleRate,
      seconds: clip.seconds,
      bytes: clip.blob.size,
      latencyMs: clip.latencyMs,
      streamed: true,
      request: clip.request,
      createdAt: new Date(),
    };
    this.history.update((h) => [result, ...h]);
    return result;
  }

  /** Build the exact JSON the API receives. Shown in the UI for the talk. */
  buildSingleBody(req: SingleSpeakerRequest, stream = false): InteractionsBody {
    const item: ContentItem = { type: 'text', text: req.text };
    if (req.style?.trim()) item.annotations = [{ type: 'speech_metadata', style: req.style.trim() }];
    return {
      model: req.model,
      input: [{ type: 'user_input', content: [item] }],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice: req.voice }] },
      ...(stream ? { stream: true } : {}),
    };
  }

  buildMultiBody(req: MultiSpeakerRequest, stream = false): InteractionsBody {
    const content: ContentItem[] = req.turns
      .filter((t) => t.text.trim())
      .map((t) => ({
        type: 'text',
        text: t.text,
        annotations: [
          {
            type: 'speech_metadata',
            speaker: t.speaker,
            ...(t.style?.trim() ? { style: t.style.trim() } : {}),
          },
        ],
      }));
    return {
      model: req.model,
      input: [{ type: 'user_input', content }],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: { mode: 'conversational', speakers: req.speakers },
      },
      ...(stream ? { stream: true } : {}),
    };
  }

  async speak(body: InteractionsBody, meta: { kind: 'single' | 'multi'; label: string }): Promise<TtsResult | null> {
    if (!this.apiKey()) {
      this.error.set('No hay API key. Define GEMINI_API_KEY en .env o pega una en la caja de API key.');
      return null;
    }
    this.busy.set(true);
    this.error.set(null);
    this.streamStatus.set(null);
    const started = performance.now();
    try {
      const result = body.stream ? await this.runStreaming(body, meta, started) : await this.runUnary(body, meta, started);
      this.history.update((h) => [result, ...h]);
      return result;
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      this.busy.set(false);
      this.streamStatus.set(null);
    }
  }

  private async runUnary(body: InteractionsBody, meta: { kind: 'single' | 'multi'; label: string }, started: number): Promise<TtsResult> {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey() },
      body: JSON.stringify(body),
    });
    const latencyMs = performance.now() - started;
    if (!res.ok) throw new Error(await describeApiError(res));
    const json = await res.json();
    const audio = this.findLastAudio(json);
    if (!audio) throw new Error('La respuesta no contenía ningún bloque de audio.');
    const bytes = base64ToBytes(audio.data);
    const wav = toWavBlob(bytes, audio.mime_type);
    return this.makeResult(meta, body, wav.blob, audio.mime_type ?? 'audio/wav', wav.sampleRate, wav.seconds, latencyMs, false);
  }

  private async runStreaming(body: InteractionsBody, meta: { kind: 'single' | 'multi'; label: string }, started: number): Promise<TtsResult> {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey() },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(await describeApiError(res));
    if (!res.body) throw new Error('Este navegador no soporta streaming.');

    const player = new PcmStreamPlayer(24000);
    const chunks: Uint8Array[] = [];
    let firstChunkMs: number | null = null;
    let mime = 'audio/l16;rate=24000';
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    const handleEvent = (raw: string) => {
      const line = raw.trim();
      if (!line) return;
      let json: unknown;
      try {
        json = JSON.parse(line);
      } catch {
        return;
      }
      const audio = this.findDeltaAudio(json);
      if (!audio) return;
      if (firstChunkMs === null) firstChunkMs = performance.now() - started;
      if (audio.mime_type) mime = audio.mime_type;
      const bytes = base64ToBytes(audio.data);
      chunks.push(bytes);
      player.push(bytes);
      const total = chunks.reduce((n, c) => n + c.length, 0);
      this.streamStatus.set(`${chunks.length} fragmentos · ${(total / 48000).toFixed(1)} s de audio recibidos · reproduciendo`);
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      // Server-sent events are separated by blank lines; tolerate NDJSON too.
      const parts = buffer.split(/\r?\n\r?\n|\r?\n(?=\{)/);
      buffer = parts.pop() ?? '';
      for (const part of parts) {
        for (const line of part.split(/\r?\n/)) {
          handleEvent(line.startsWith('data:') ? line.slice(5) : line);
        }
      }
    }
    if (buffer.trim()) handleEvent(buffer.startsWith('data:') ? buffer.slice(5) : buffer);

    // Let the scheduled audio play out before we tear down the context.
    this.streamStatus.set(`${chunks.length} fragmentos recibidos · terminando de reproducir`);
    await new Promise((r) => setTimeout(r, player.remaining() * 1000 + 100));
    await player.close();

    const total = chunks.reduce((n, c) => n + c.length, 0);
    const pcm = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) {
      pcm.set(c, off);
      off += c.length;
    }
    if (pcm.length === 0) throw new Error('El stream terminó sin audio.');
    const wav = pcm16ToWav(pcm, 24000);
    const result = this.makeResult(meta, body, new Blob([wav as BlobPart], { type: 'audio/wav' }), mime, 24000, pcm.length / 48000, firstChunkMs ?? performance.now() - started, true);
    result.streamInfo = { chunks: chunks.length, firstChunkMs: firstChunkMs ?? result.latencyMs };
    return result;
  }

  private makeResult(
    meta: { kind: 'single' | 'multi'; label: string },
    request: InteractionsBody,
    blob: Blob,
    mime: string,
    sampleRate: number,
    seconds: number,
    latencyMs: number,
    streamed: boolean,
  ): TtsResult {
    return {
      id: crypto.randomUUID(),
      kind: meta.kind,
      label: meta.label,
      model: request.model,
      blob,
      url: URL.createObjectURL(blob),
      mime,
      sampleRate,
      seconds,
      bytes: blob.size,
      latencyMs,
      streamed,
      request,
      createdAt: new Date(),
    };
  }

  /** Unary responses: audio lives in steps[].content[] (type "audio"). Take the last one. */
  private findLastAudio(json: unknown): { data: string; mime_type?: string } | null {
    const found: { data: string; mime_type?: string }[] = [];
    const walk = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) return node.forEach(walk);
      const o = node as Record<string, unknown>;
      if (o['type'] === 'audio' && typeof o['data'] === 'string') {
        found.push({ data: o['data'], mime_type: (o['mime_type'] as string) ?? (o['mimeType'] as string) });
      }
      Object.values(o).forEach(walk);
    };
    walk(json);
    return found.at(-1) ?? null;
  }

  /** Streaming events: { event_type: "step.delta", delta: { type: "audio", data } }. */
  private findDeltaAudio(json: unknown): { data: string; mime_type?: string } | null {
    if (!json || typeof json !== 'object') return null;
    const o = json as Record<string, unknown>;
    const delta = (o['delta'] ?? o) as Record<string, unknown>;
    if (delta['type'] === 'audio' && typeof delta['data'] === 'string') {
      return { data: delta['data'], mime_type: (delta['mime_type'] as string) ?? (delta['mimeType'] as string) };
    }
    return this.findLastAudio(json);
  }
}

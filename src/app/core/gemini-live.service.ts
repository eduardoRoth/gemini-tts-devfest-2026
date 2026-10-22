import { Injectable, inject, signal } from '@angular/core';
import { GoogleGenAI, Modality, type LiveServerMessage, type Session } from '@google/genai';
import { GeminiTtsService } from './gemini-tts.service';
import { PcmStreamPlayer, base64ToBytes, pcm16ToWav } from './audio.utils';

/** Native-audio Live model: it listens and speaks itself over one WebSocket. */
export const LIVE_MODEL = 'gemini-3.8-live';
const MIC_RATE = 16000;
const OUT_RATE = 24000;

export type LiveState = 'idle' | 'connecting' | 'live' | 'error';

export interface LiveMessage {
  role: 'user' | 'model';
  text: string;
  /** For model turns: ms between the end of your speech and the first audio chunk. */
  latencyMs?: number;
  /** For model turns: the spoken answer as a WAV, playable after hanging up. */
  audioUrl?: string;
  seconds?: number;
}

/** AudioWorklet that forwards mono Float32 frames to the main thread in ~100 ms batches. */
const WORKLET_SOURCE = `
class MicTap extends AudioWorkletProcessor {
  constructor() { super(); this.buf = []; this.n = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch) {
      this.buf.push(ch.slice(0)); this.n += ch.length;
      if (this.n >= 1600) {
        const out = new Float32Array(this.n); let o = 0;
        for (const b of this.buf) { out.set(b, o); o += b.length; }
        this.port.postMessage(out, [out.buffer]); this.buf = []; this.n = 0;
      }
    }
    return true;
  }
}
registerProcessor('mic-tap', MicTap);`;

@Injectable({ providedIn: 'root' })
export class GeminiLiveService {
  private readonly tts = inject(GeminiTtsService);

  readonly state = signal<LiveState>('idle');
  readonly error = signal<string | null>(null);
  readonly muted = signal(false);
  /** Finished turns. */
  readonly messages = signal<LiveMessage[]>([]);
  /** Transcript of what you are saying right now, before the turn completes. */
  readonly liveUserText = signal('');
  /** Transcript of what the model is saying right now. */
  readonly liveModelText = signal('');
  readonly speaking = signal(false);
  /** Config sent on connect, for the request preview. */
  readonly setup = signal<unknown>(null);
  readonly stats = signal({ turns: 0, audioChunks: 0, micChunks: 0, lastLatencyMs: 0 });

  private session: Session | null = null;
  private micCtx: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private player: PcmStreamPlayer | null = null;
  private lastUserSpeechAt = 0;
  private turnFirstAudioSeen = false;
  /** Raw 24 kHz PCM of the model turn in progress, kept so it can be replayed later. */
  private turnPcm: Uint8Array[] = [];

  async connect(voice: string, systemInstruction: string): Promise<void> {
    if (this.session) return;
    if (!this.tts.apiKey()) {
      this.error.set('No hay API key. Define GEMINI_API_KEY en .env o pega una en la caja de API key.');
      this.state.set('error');
      return;
    }
    this.error.set(null);
    this.state.set('connecting');
    this.messages.set([]);
    this.liveUserText.set('');
    this.liveModelText.set('');
    this.stats.set({ turns: 0, audioChunks: 0, micChunks: 0, lastLatencyMs: 0 });

    const config = {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
      systemInstruction,
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    };
    this.setup.set({ model: LIVE_MODEL, config });

    try {
      const ai = new GoogleGenAI({ apiKey: this.tts.apiKey(), apiVersion: 'v1beta' });
      this.player = new PcmStreamPlayer(OUT_RATE);
      this.session = await ai.live.connect({
        model: LIVE_MODEL,
        config,
        callbacks: {
          onopen: () => this.state.set('live'),
          onmessage: (m) => this.onMessage(m),
          onerror: (e) => {
            this.error.set(e.message || 'Error en la conexión Live.');
            this.state.set('error');
          },
          onclose: (e) => {
            // A close with a reason is the server refusing or dropping us; a plain 1000 is our own hang-up.
            if (this.state() !== 'error' && e.code !== 1000 && e.reason) {
              this.error.set(`Conexión cerrada: ${e.reason}`);
              this.state.set('error');
            }
            void this.teardown();
          },
        },
      });
      await this.startMic();
      this.state.set('live');
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : String(e));
      this.state.set('error');
      await this.teardown();
    }
  }

  async disconnect(): Promise<void> {
    this.session?.close();
    await this.teardown();
    this.state.set('idle');
  }

  setMuted(on: boolean): void {
    this.muted.set(on);
    if (on) this.session?.sendRealtimeInput({ audioStreamEnd: true });
  }

  private async startMic(): Promise<void> {
    this.micStream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    this.micCtx = new AudioContext({ sampleRate: MIC_RATE });
    const url = URL.createObjectURL(new Blob([WORKLET_SOURCE], { type: 'application/javascript' }));
    await this.micCtx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    const source = this.micCtx.createMediaStreamSource(this.micStream);
    const tap = new AudioWorkletNode(this.micCtx, 'mic-tap');
    tap.port.onmessage = (e: MessageEvent<Float32Array>) => this.sendMic(e.data);
    source.connect(tap);
    // Keep the graph alive without echoing the mic to the speakers.
    const sink = this.micCtx.createGain();
    sink.gain.value = 0;
    tap.connect(sink).connect(this.micCtx.destination);
  }

  private sendMic(samples: Float32Array): void {
    if (!this.session || this.muted()) return;
    const pcm = new Int16Array(samples.length);
    let loud = false;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      if (Math.abs(s) > 0.02) loud = true;
    }
    if (loud) this.lastUserSpeechAt = performance.now();
    this.session.sendRealtimeInput({ audio: { data: bytesToBase64(new Uint8Array(pcm.buffer)), mimeType: `audio/pcm;rate=${MIC_RATE}` } });
    this.stats.update((s) => ({ ...s, micChunks: s.micChunks + 1 }));
  }

  private onMessage(m: LiveServerMessage): void {
    const sc = m.serverContent;
    if (!sc) return;

    if (sc.interrupted) {
      // You talked over the model: drop the queued audio, keep what was already said as a clip.
      this.resetPlayer();
      this.speaking.set(false);
      const partial = this.liveModelText().trim();
      const clip = this.finishTurnAudio(partial);
      if (clip) this.messages.update((ms) => [...ms, { role: 'model', text: partial ? `${partial} …` : '(interrumpida)', latencyMs: this.stats().lastLatencyMs, ...clip }]);
      this.liveModelText.set('');
      this.turnFirstAudioSeen = false;
    }
    if (sc.inputTranscription?.text) {
      this.liveUserText.update((t) => t + sc.inputTranscription!.text);
      this.lastUserSpeechAt = performance.now();
    }
    if (sc.outputTranscription?.text) this.liveModelText.update((t) => t + sc.outputTranscription!.text);

    const audio = m.data;
    if (audio) {
      if (!this.turnFirstAudioSeen) {
        this.turnFirstAudioSeen = true;
        const latency = this.lastUserSpeechAt ? Math.round(performance.now() - this.lastUserSpeechAt) : 0;
        this.stats.update((s) => ({ ...s, lastLatencyMs: latency }));
        // Close the user's turn in the thread once the model starts answering.
        const userText = this.liveUserText().trim();
        if (userText) this.messages.update((ms) => [...ms, { role: 'user', text: userText }]);
        this.liveUserText.set('');
      }
      this.speaking.set(true);
      const bytes = base64ToBytes(audio);
      this.turnPcm.push(bytes);
      this.player?.push(bytes);
      this.stats.update((s) => ({ ...s, audioChunks: s.audioChunks + 1 }));
    }

    if (sc.turnComplete) {
      const modelText = this.liveModelText().trim();
      const userText = this.liveUserText().trim();
      const clip = this.finishTurnAudio(modelText);
      this.messages.update((ms) => [
        ...ms,
        ...(userText ? [{ role: 'user' as const, text: userText }] : []),
        ...(modelText || clip ? [{ role: 'model' as const, text: modelText, latencyMs: this.stats().lastLatencyMs, ...clip }] : []),
      ]);
      this.liveUserText.set('');
      this.liveModelText.set('');
      this.turnFirstAudioSeen = false;
      this.stats.update((s) => ({ ...s, turns: s.turns + 1 }));
      const remaining = this.player?.remaining() ?? 0;
      setTimeout(() => this.speaking.set(false), remaining * 1000);
    }
  }

  /** Wrap the turn's PCM in a WAV, add it to the results panel and return what the thread needs. */
  private finishTurnAudio(text: string): { audioUrl: string; seconds: number } | null {
    const chunks = this.turnPcm;
    this.turnPcm = [];
    const total = chunks.reduce((n, c) => n + c.length, 0);
    if (total === 0) return null;
    const pcm = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) {
      pcm.set(c, off);
      off += c.length;
    }
    return this.storeClip(pcm, text);
  }

  private storeClip(pcm: Uint8Array, text: string): { audioUrl: string; seconds: number } {
    const wav = pcm16ToWav(pcm, OUT_RATE);
    const blob = new Blob([wav as BlobPart], { type: 'audio/wav' });
    const seconds = pcm.length / (OUT_RATE * 2);
    const voice = (this.setup() as { config?: { speechConfig?: { voiceConfig?: { prebuiltVoiceConfig?: { voiceName?: string } } } } })?.config?.speechConfig?.voiceConfig?.prebuiltVoiceConfig?.voiceName ?? 'Live';
    const result = this.tts.addClip({
      kind: 'single',
      label: `En vivo · ${voice} · ${text || '(sin transcripción)'}`,
      blob,
      mime: `audio/pcm;rate=${OUT_RATE}`,
      sampleRate: OUT_RATE,
      seconds,
      latencyMs: this.stats().lastLatencyMs,
      model: LIVE_MODEL,
      request: this.setup(),
    });
    return { audioUrl: result.url, seconds };
  }

  private resetPlayer(): void {
    void this.player?.close();
    this.player = new PcmStreamPlayer(OUT_RATE);
  }

  private async teardown(): Promise<void> {
    this.session = null;
    const partial = this.liveModelText().trim();
    const clip = this.finishTurnAudio(partial);
    if (clip) this.messages.update((ms) => [...ms, { role: 'model', text: partial, latencyMs: this.stats().lastLatencyMs, ...clip }]);
    this.liveModelText.set('');
    this.micStream?.getTracks().forEach((t) => t.stop());
    this.micStream = null;
    await this.micCtx?.close().catch(() => undefined);
    this.micCtx = null;
    await this.player?.close().catch(() => undefined);
    this.player = null;
    this.speaking.set(false);
    if (this.state() === 'live' || this.state() === 'connecting') this.state.set('idle');
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

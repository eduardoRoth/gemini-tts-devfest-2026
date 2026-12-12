import { Component, DestroyRef, ElementRef, afterRenderEffect, computed, inject, signal, viewChild } from '@angular/core';
import { GeminiTtsService } from '../core/gemini-tts.service';
import { ChatMessage, GeminiTextService, TEXT_MODEL } from '../core/gemini-text.service';
import { VOICES } from '../core/catalog';
import { SettingsStore } from '../core/settings.store';
import { RequestPreview } from './request-preview';
import { Select, SelectOption } from './select';

const LITE_TTS = 'gemini-3.8-flash-lite-tts';

/** Push to talk: record, let Gemini transcribe and answer, speak the answer with streaming. */
@Component({
  selector: 'app-chat',
  imports: [RequestPreview, Select],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat {
  private readonly tts = inject(GeminiTtsService);
  protected readonly text = inject(GeminiTextService);
  protected readonly settings = inject(SettingsStore);
  protected readonly textModel = TEXT_MODEL;
  protected readonly liteTts = LITE_TTS;

  protected readonly voiceOptions: SelectOption[] = VOICES.map((v) => ({ value: v.name, label: v.name, hint: `${v.timbre} · ${v.character} · ${v.note}` }));
  protected readonly voice = signal('Achird');
  protected readonly random = signal(false);
  /** In random mode, the voice Gemini picked on the first reply; kept for the whole session. */
  protected readonly sessionVoice = signal<string | null>(null);
  protected readonly messages = signal<ChatMessage[]>([]);
  protected readonly recording = signal(false);
  protected readonly seconds = signal(0);
  protected readonly micError = signal<string | null>(null);
  protected readonly phase = signal<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  protected readonly busy = computed(() => this.text.busy() || this.tts.busy());
  protected readonly usingLite = computed(() => this.settings.model() === LITE_TTS);

  private readonly thread = viewChild<ElementRef<HTMLElement>>('thread');

  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private stream: MediaStream | null = null;
  /** True while getUserMedia is pending, so a second press does not open another mic. */
  private opening = false;
  /** True from press to release, including while the mic is still opening. */
  private pressed = false;

  constructor() {
    // This mode always streams, so the results panel can say so; leaving the tab clears the notice.
    this.tts.streamArmed.set(true);
    inject(DestroyRef).onDestroy(() => {
      this.stopRecording();
      this.tts.streamArmed.set(false);
    });
    // Scroll the thread to the newest message whenever the list changes.
    afterRenderEffect(() => {
      this.messages();
      const el = this.thread()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  protected useLite(): void {
    this.settings.setModel(LITE_TTS);
  }

  /** Pointer down on the mic: start recording. */
  async startRecording(): Promise<void> {
    if (this.opening || this.recording() || this.busy()) return;
    this.opening = true;
    this.pressed = true;
    this.micError.set(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      this.micError.set('No se pudo acceder al micrófono. Revisa los permisos del navegador.');
      return;
    } finally {
      this.opening = false;
    }
    if (!this.pressed) {
      // Released before the mic opened (a quick tap, or the permission prompt took the click): nothing to send.
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    this.stream = stream;
    const mime = pickMime();
    this.recorder = mime ? new MediaRecorder(this.stream, { mimeType: mime }) : new MediaRecorder(this.stream);
    this.chunks = [];
    this.recorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    this.recorder.onstop = () => void this.handleRecording();
    this.recorder.start();
    this.recording.set(true);
    this.phase.set('listening');
    this.seconds.set(0);
    this.timer = setInterval(() => this.seconds.update((s) => s + 1), 1000);
  }

  /** Pointer up or leaving the button: stop and send. */
  stopRecording(): void {
    this.pressed = false;
    if (!this.recording()) return;
    this.recording.set(false);
    if (this.timer) clearInterval(this.timer);
    this.recorder?.stop();
    this.stream?.getTracks().forEach((t) => t.stop());
  }

  private async handleRecording(): Promise<void> {
    const type = this.recorder?.mimeType || 'audio/webm';
    const blob = new Blob(this.chunks, { type });
    if (blob.size < 2000) {
      // A tap, not a message.
      this.phase.set('idle');
      return;
    }
    this.phase.set('thinking');
    const base64 = await toBase64(blob);
    // Random only applies to the first reply; after that the session voice is fixed so it never flips mid-chat.
    const fixed = this.random() ? this.sessionVoice() : this.voice();
    const reply = await this.text.chat({ base64, mime: type.split(';')[0] }, this.messages(), {
      voice: fixed,
      random: this.random() && !fixed,
    });
    if (!reply) {
      this.phase.set('idle');
      return;
    }
    if (this.random() && !this.sessionVoice()) this.sessionVoice.set(reply.voice);
    const voice = this.random() ? (this.sessionVoice() ?? reply.voice) : this.voice();
    this.messages.update((m) => [...m, { role: 'user', text: reply.transcript }, { role: 'model', text: reply.reply, voice, style: reply.style }]);
    this.phase.set('speaking');
    const body = this.tts.buildSingleBody({ model: this.settings.model(), text: reply.reply, style: reply.style, voice }, true);
    await this.tts.speak(body, { kind: 'single', label: `${voice} · ${reply.reply}` });
    this.phase.set('idle');
  }

  protected setRandom(on: boolean): void {
    this.random.set(on);
    this.sessionVoice.set(null);
  }

  protected clear(): void {
    this.messages.set([]);
    this.sessionVoice.set(null);
  }
}

function pickMime(): string | undefined {
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
  return candidates.find((c) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c));
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

import { Component, DestroyRef, ElementRef, afterRenderEffect, computed, inject, signal, viewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { GeminiLiveService, LIVE_MODEL } from '../core/gemini-live.service';
import { TEXT_MODEL } from '../core/gemini-text.service';
import { VOICES } from '../core/catalog';
import { RequestPreview } from './request-preview';
import { Select, SelectOption } from './select';

const SYSTEM = `Eres una asistente de voz simpática en una charla de DevFest Monterrey sobre la API de texto a voz de Gemini. Hablas en español mexicano, con naturalidad y frases cortas. Responde en una o dos frases y deja que la persona siga hablando.`;

/** One WebSocket, audio both ways: the Live model listens while you talk and answers with its own voice. */
@Component({
  selector: 'app-live',
  imports: [RequestPreview, Select, DecimalPipe],
  templateUrl: './live.html',
  styleUrl: './live.scss',
})
export class Live {
  protected readonly live = inject(GeminiLiveService);
  protected readonly liveModel = LIVE_MODEL;
  protected readonly textModel = TEXT_MODEL;

  protected readonly voiceOptions: SelectOption[] = VOICES.map((v) => ({ value: v.name, label: v.name, hint: `${v.timbre} · ${v.character} · ${v.note}` }));
  protected readonly voice = signal('Achird');
  protected readonly connected = computed(() => this.live.state() === 'live');
  private readonly thread = viewChild<ElementRef<HTMLElement>>('thread');

  constructor() {
    inject(DestroyRef).onDestroy(() => void this.live.disconnect());
    afterRenderEffect(() => {
      this.live.messages();
      this.live.liveUserText();
      this.live.liveModelText();
      const el = this.thread()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  protected toggle(): void {
    if (this.connected() || this.live.state() === 'connecting') void this.live.disconnect();
    else void this.live.connect(this.voice(), SYSTEM);
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { GeminiTtsService, SpeechTurn } from '../core/gemini-tts.service';
import { CONVERSATION_PRESETS, VOICES } from '../core/catalog';
import { SettingsStore } from '../core/settings.store';
import { RequestPreview } from './request-preview';

interface Speaker {
  name: string;
  voice: string;
}

@Component({
  selector: 'app-conversation',
  imports: [RequestPreview],
  templateUrl: './conversation.html',
  styleUrl: './conversation.scss',
})
export class Conversation {
  private readonly tts = inject(GeminiTtsService);
  protected readonly settings = inject(SettingsStore);
  protected readonly voices = VOICES;
  protected readonly presets = CONVERSATION_PRESETS;

  protected readonly speakers = signal<[Speaker, Speaker]>([
    { ...CONVERSATION_PRESETS[0].speakers[0] },
    { ...CONVERSATION_PRESETS[0].speakers[1] },
  ]);
  protected readonly turns = signal<SpeechTurn[]>(CONVERSATION_PRESETS[0].turns.map((t) => ({ ...t })));
  protected readonly stream = signal(false);
  protected readonly busy = this.tts.busy;
  protected readonly streamStatus = this.tts.streamStatus;

  protected readonly body = computed(() =>
    this.tts.buildMultiBody(
      {
        model: this.settings.model(),
        speakers: this.speakers().map((s) => ({ speaker: s.name, voice: s.voice })),
        turns: this.turns(),
      },
      this.stream(),
    ),
  );

  protected applyPreset(i: number): void {
    const p = this.presets[i];
    this.speakers.set([{ ...p.speakers[0] }, { ...p.speakers[1] }]);
    this.turns.set(p.turns.map((t) => ({ ...t })));
  }

  protected setSpeaker(idx: 0 | 1, patch: Partial<Speaker>): void {
    const prev = this.speakers()[idx].name;
    this.speakers.update((s) => {
      const next: [Speaker, Speaker] = [{ ...s[0] }, { ...s[1] }];
      next[idx] = { ...next[idx], ...patch };
      return next;
    });
    if (patch.name !== undefined && patch.name !== prev) {
      // Keep existing turns pointing at the renamed speaker.
      this.turns.update((ts) => ts.map((t) => (t.speaker === prev ? { ...t, speaker: patch.name! } : t)));
    }
  }

  protected updateTurn(i: number, patch: Partial<SpeechTurn>): void {
    this.turns.update((ts) => ts.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  }

  protected addTurn(): void {
    const last = this.turns().at(-1)?.speaker;
    const [a, b] = this.speakers();
    const speaker = last === a.name ? b.name : a.name;
    this.turns.update((ts) => [...ts, { speaker, text: '', style: '' }]);
  }

  protected removeTurn(i: number): void {
    this.turns.update((ts) => ts.filter((_, j) => j !== i));
  }

  protected async speak(): Promise<void> {
    const [a, b] = this.speakers();
    await this.tts.speak(this.body(), { kind: 'multi', label: `${a.name} & ${b.name} · ${this.turns().length} turns` });
  }
}

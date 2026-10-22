import { Component, computed, inject, signal } from '@angular/core';
import { GeminiTtsService, SpeechTurn } from '../core/gemini-tts.service';
import { CONVERSATION_PRESETS, EXPRESSIVE_TAGS, VOICES, Voice } from '../core/catalog';
import { randomSeed } from '../core/avatar';
import { SettingsStore } from '../core/settings.store';
import { RequestPreview } from './request-preview';
import { Select, SelectOption } from './select';
import { Avatar } from './avatar';

type Timbre = Voice['timbre'];

interface Speaker {
  name: string;
  voice: string;
  timbre: Timbre;
  avatar: string;
}

@Component({
  selector: 'app-conversation',
  imports: [RequestPreview, Select, Avatar],
  templateUrl: './conversation.html',
  styleUrl: './conversation.scss',
})
export class Conversation {
  private readonly tts = inject(GeminiTtsService);
  protected readonly settings = inject(SettingsStore);
  protected readonly tags = EXPRESSIVE_TAGS;

  protected readonly timbreOptions: SelectOption[] = [
    { value: 'femenina', label: 'Femenina', hint: 'voces F' },
    { value: 'masculina', label: 'Masculina', hint: 'voces M' },
  ];

  protected readonly speakers = signal<[Speaker, Speaker]>([
    { ...CONVERSATION_PRESETS[0].speakers[0], timbre: timbreOf(CONVERSATION_PRESETS[0].speakers[0].voice), avatar: randomSeed() },
    { ...CONVERSATION_PRESETS[0].speakers[1], timbre: timbreOf(CONVERSATION_PRESETS[0].speakers[1].voice), avatar: randomSeed() },
  ]);
  protected readonly turns = signal<SpeechTurn[]>(CONVERSATION_PRESETS[0].turns.map((t) => ({ ...t })));
  protected readonly stream = signal(false);
  protected readonly busy = this.tts.busy;

  /** Voice options for each speaker, filtered by that speaker's timbre. */
  protected readonly voiceOptions = computed<[SelectOption[], SelectOption[]]>(() => {
    const build = (timbre: Timbre): SelectOption[] =>
      VOICES.filter((v) => v.timbre === timbre).map((v) => ({ value: v.name, label: v.name, hint: `${v.character} · ${v.note}` }));
    const [a, b] = this.speakers();
    return [build(a.timbre), build(b.timbre)];
  });

  protected readonly speakerOptions = computed<SelectOption[]>(() =>
    this.speakers().map((s) => ({ value: s.name, label: s.name, hint: `${s.voice} · ${s.timbre}` })),
  );

  protected setStream(on: boolean): void {
    this.stream.set(on);
    this.tts.streamArmed.set(on);
  }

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

  protected setSpeaker(idx: 0 | 1, patch: Partial<Speaker>): void {
    const prev = this.speakers()[idx].name;
    this.speakers.update((s) => {
      const next: [Speaker, Speaker] = [{ ...s[0] }, { ...s[1] }];
      next[idx] = { ...next[idx], ...patch };
      // A timbre change keeps the voice only if it still fits; otherwise pick the first voice of that timbre.
      if (patch.timbre && timbreOf(next[idx].voice) !== patch.timbre) {
        next[idx].voice = VOICES.find((v) => v.timbre === patch.timbre)!.name;
      }
      return next;
    });
    if (patch.name !== undefined && patch.name !== prev) {
      // Keep existing turns pointing at the renamed speaker.
      this.turns.update((ts) => ts.map((t) => (t.speaker === prev ? { ...t, speaker: patch.name! } : t)));
    }
  }

  protected rerollAvatar(idx: 0 | 1): void {
    this.setSpeaker(idx, { avatar: randomSeed() });
  }

  protected speakerOf(name: string | undefined): Speaker | undefined {
    return this.speakers().find((s) => s.name === name);
  }

  protected speakerIndex(name: string | undefined): 0 | 1 | -1 {
    const i = this.speakers().findIndex((s) => s.name === name);
    return i === 0 ? 0 : i === 1 ? 1 : -1;
  }

  protected updateTurn(i: number, patch: Partial<SpeechTurn>): void {
    this.turns.update((ts) => ts.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  }

  protected insertTag(i: number, tag: string, area: HTMLTextAreaElement): void {
    const t = this.turns()[i].text;
    const start = area.selectionStart ?? t.length;
    const end = area.selectionEnd ?? start;
    const next = `${t.slice(0, start)}${start > 0 && t[start - 1] !== ' ' ? ' ' : ''}${tag} ${t.slice(end)}`;
    this.updateTurn(i, { text: next });
    queueMicrotask(() => {
      area.focus();
      const pos = start + tag.length + 2;
      area.setSelectionRange(pos, pos);
    });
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
    await this.tts.speak(this.body(), { kind: 'multi', label: `${a.name} & ${b.name} · ${this.turns().length} turnos` });
  }
}

function timbreOf(voice: string): Timbre {
  return VOICES.find((v) => v.name === voice)?.timbre ?? 'femenina';
}

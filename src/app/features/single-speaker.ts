import { Component, computed, inject, signal } from '@angular/core';
import { GeminiTtsService } from '../core/gemini-tts.service';
import { EXPRESSIVE_TAGS, STYLE_EXAMPLES, STYLE_PRESETS, VOICE_GROUPS, VOICES, VoiceGroupId } from '../core/catalog';
import { SettingsStore } from '../core/settings.store';
import { AccordionContent, AccordionGroup, AccordionPanel, AccordionTrigger } from '@angular/aria/accordion';
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { RequestPreview } from './request-preview';

@Component({
  selector: 'app-single-speaker',
  imports: [RequestPreview, Tabs, TabList, Tab, TabPanel, TabContent, AccordionGroup, AccordionTrigger, AccordionPanel, AccordionContent],
  templateUrl: './single-speaker.html',
  styleUrl: './single-speaker.scss',
})
export class SingleSpeaker {
  private readonly tts = inject(GeminiTtsService);
  protected readonly settings = inject(SettingsStore);

  protected readonly groups = VOICE_GROUPS.map((g) => ({ ...g, voices: VOICES.filter((v) => v.group === g.id) }));
  protected readonly tags = EXPRESSIVE_TAGS;
  protected readonly styleExamples = STYLE_EXAMPLES;

  protected readonly text = signal(STYLE_PRESETS[0].text);
  protected readonly style = signal(STYLE_PRESETS[0].style);
  protected readonly voice = signal(STYLE_PRESETS[0].voice);
  protected readonly stream = signal(false);
  /** Both advanced sections start collapsed; the trigger shows a summary of the current value. */
  protected readonly styleOpen = signal(false);
  protected readonly voiceOpen = signal(false);
  protected readonly busy = this.tts.busy;

  protected setStream(on: boolean): void {
    this.stream.set(on);
    this.tts.streamArmed.set(on);
  }

  protected readonly selected = computed(() => VOICES.find((v) => v.name === this.voice()));
  /** Family tab in view. Starts on the family of the preselected voice. */
  protected readonly activeGroup = signal<VoiceGroupId>(VOICES.find((v) => v.name === STYLE_PRESETS[0].voice)?.group ?? 'energetic');

  protected readonly body = computed(() =>
    this.tts.buildSingleBody(
      { model: this.settings.model(), text: this.text(), style: this.style(), voice: this.voice() },
      this.stream(),
    ),
  );

  protected insertTag(tag: string, area: HTMLTextAreaElement): void {
    const start = area.selectionStart ?? this.text().length;
    const end = area.selectionEnd ?? start;
    const t = this.text();
    const next = `${t.slice(0, start)}${start > 0 && t[start - 1] !== ' ' ? ' ' : ''}${tag} ${t.slice(end)}`;
    this.text.set(next);
    queueMicrotask(() => {
      area.focus();
      const pos = start + tag.length + 2;
      area.setSelectionRange(pos, pos);
    });
  }

  protected async speak(): Promise<void> {
    await this.tts.speak(this.body(), { kind: 'single', label: `${this.voice()} · ${this.text().slice(0, 48)}` });
  }

  /** Quick preview of a voice with a fixed phrase, handy when browsing the groups. */
  protected async preview(voice: string): Promise<void> {
    this.voice.set(voice);
    const body = this.tts.buildSingleBody({
      model: this.settings.model(),
      text: `Hola, soy ${voice}. Así es como sueno.`,
      voice,
    });
    await this.tts.speak(body, { kind: 'single', label: `Muestra · ${voice}` });
  }
}

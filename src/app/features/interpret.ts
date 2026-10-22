import { Component, computed, inject, signal } from '@angular/core';
import { GeminiTtsService, InteractionsBody } from '../core/gemini-tts.service';
import { GeminiTextService, SpeechPlan, TEXT_MODEL } from '../core/gemini-text.service';
import { VOICES } from '../core/catalog';
import { SettingsStore } from '../core/settings.store';
import { RequestPreview } from './request-preview';
import { Select, SelectOption } from './select';

const SAMPLE = `Era la última demo del día y el proyector decidió apagarse justo cuando Eduardo abría el playground.
—¿En serio? —susurró Ana desde la primera fila—. Siempre pasa en vivo.
Eduardo respiró hondo, sonrió al público y dijo: "Tranquilos, para eso existe el streaming: mientras arreglamos la pantalla, escuchen esto".
El proyector volvió. La sala aplaudió.`;

/** Paste a story or situation; Gemini decides if it is one narrator or a dialogue, then speaks it. */
@Component({
  selector: 'app-interpret',
  imports: [RequestPreview, Select],
  templateUrl: './interpret.html',
  styleUrl: './interpret.scss',
})
export class Interpret {
  private readonly tts = inject(GeminiTtsService);
  protected readonly text = inject(GeminiTextService);
  protected readonly settings = inject(SettingsStore);
  protected readonly textModel = TEXT_MODEL;

  protected readonly voiceOptions: SelectOption[] = VOICES.map((v) => ({ value: v.name, label: v.name, hint: `${v.timbre} · ${v.character} · ${v.note}` }));

  protected readonly story = signal(SAMPLE);
  protected readonly voice = signal('Sulafat');
  protected readonly random = signal(true);
  protected readonly stream = signal(false);
  protected readonly plan = signal<SpeechPlan | null>(null);
  protected readonly busy = computed(() => this.text.busy() || this.tts.busy());
  protected readonly phase = signal<'idle' | 'reading' | 'speaking'>('idle');

  /** The TTS body that the current plan produces, for the request preview. */
  protected readonly ttsBody = computed<InteractionsBody | null>(() => {
    const p = this.plan();
    if (!p) return null;
    return this.toBody(p);
  });

  protected setStream(on: boolean): void {
    this.stream.set(on);
    this.tts.streamArmed.set(on);
  }

  protected async interpretAndSpeak(): Promise<void> {
    this.phase.set('reading');
    const plan = await this.text.interpret(this.story(), { voice: this.random() ? null : this.voice(), random: this.random() });
    this.plan.set(plan);
    if (!plan) {
      this.phase.set('idle');
      return;
    }
    await this.speakPlan(plan);
  }

  protected async speakPlan(plan: SpeechPlan): Promise<void> {
    this.phase.set('speaking');
    const label = plan.mode === 'multi' ? `${plan.title} · ${plan.speakers.map((s) => s.name).join(' & ')}` : `${plan.title} · ${plan.speakers[0].voice}`;
    await this.tts.speak(this.toBody(plan), { kind: plan.mode, label });
    this.phase.set('idle');
  }

  private toBody(plan: SpeechPlan): InteractionsBody {
    if (plan.mode === 'multi') {
      return this.tts.buildMultiBody(
        { model: this.settings.model(), speakers: plan.speakers.map((s) => ({ speaker: s.name, voice: s.voice })), turns: plan.turns },
        this.stream(),
      );
    }
    // One narrator: join the turns and keep the first style as the overall delivery.
    return this.tts.buildSingleBody(
      {
        model: this.settings.model(),
        text: plan.turns.map((t) => t.text).join(' '),
        style: plan.turns[0]?.style,
        voice: plan.speakers[0].voice,
      },
      this.stream(),
    );
  }
}

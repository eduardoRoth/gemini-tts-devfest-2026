import { Component, inject, signal } from '@angular/core';
import { GeminiTtsService } from '../core/gemini-tts.service';
import { SettingsStore } from '../core/settings.store';
import { SingleSpeaker } from './single-speaker';
import { Conversation } from './conversation';
import { Results } from './results';
import { Interpret } from './interpret';
import { Chat } from './chat';

type Tab = 'single' | 'conversation' | 'interpret' | 'chat';

@Component({
  selector: 'app-playground',
  imports: [SingleSpeaker, Conversation, Results, Interpret, Chat],
  templateUrl: './playground.html',
  styleUrl: './playground.scss',
})
export class Playground {
  protected readonly tts = inject(GeminiTtsService);
  protected readonly settings = inject(SettingsStore);
  protected readonly tab = signal<Tab>('single');
  protected readonly showKey = signal(false);

  protected setTab(t: Tab): void {
    this.tab.set(t);
  }
}

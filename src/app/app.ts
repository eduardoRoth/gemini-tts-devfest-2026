import { Component, inject, signal } from '@angular/core';
import { GeminiTtsService } from './core/gemini-tts.service';
import { SettingsStore } from './core/settings.store';
import { SingleSpeaker } from './features/single-speaker';
import { Conversation } from './features/conversation';
import { Results } from './features/results';

type Tab = 'single' | 'conversation';

@Component({
  selector: 'app-root',
  imports: [SingleSpeaker, Conversation, Results],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly tts = inject(GeminiTtsService);
  protected readonly settings = inject(SettingsStore);
  protected readonly tab = signal<Tab>('single');
  protected readonly showKey = signal(false);

  protected setTab(t: Tab): void {
    this.tab.set(t);
  }
}

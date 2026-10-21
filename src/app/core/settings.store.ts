import { Injectable, signal } from '@angular/core';
import { TTS_MODELS } from './catalog';

const KEY = 'gemini-tts-demo.model';

@Injectable({ providedIn: 'root' })
export class SettingsStore {
  readonly models = TTS_MODELS;
  readonly model = signal<string>(localStorage.getItem(KEY) ?? TTS_MODELS[0].id);

  setModel(id: string): void {
    this.model.set(id);
    localStorage.setItem(KEY, id);
  }
}

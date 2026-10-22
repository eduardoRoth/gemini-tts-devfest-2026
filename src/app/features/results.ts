import { Component, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { AccordionContent, AccordionGroup, AccordionPanel, AccordionTrigger } from '@angular/aria/accordion';
import { GeminiTtsService, TtsResult } from '../core/gemini-tts.service';

@Component({
  selector: 'app-results',
  imports: [DatePipe, DecimalPipe, AccordionGroup, AccordionTrigger, AccordionPanel, AccordionContent],
  templateUrl: './results.html',
  styleUrl: './results.scss',
})
export class Results {
  protected readonly tts = inject(GeminiTtsService);

  protected download(r: TtsResult): void {
    const a = document.createElement('a');
    a.href = r.url;
    a.download = `${r.model}-${r.createdAt.toISOString().replace(/[:.]/g, '-')}.wav`;
    a.click();
  }

  protected remove(r: TtsResult): void {
    URL.revokeObjectURL(r.url);
    this.tts.history.update((h) => h.filter((x) => x.id !== r.id));
  }
}

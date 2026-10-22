import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Shows the slide.ng deck built from deck/slides.md into public/deck. */
@Component({
  selector: 'app-tutorial',
  imports: [RouterLink],
  template: `
    <div class="bar">
      <span>Presentación: <strong>Texto a voz con Gemini</strong></span>
      <span class="hint">← → para navegar · <kbd>o</kbd> vista general · <kbd>f</kbd> pantalla completa</span>
      <span class="links">
        <a href="/deck/" target="_blank" rel="noopener">Abrir en pestaña nueva</a>
        <a routerLink="/playground">Ir al playground</a>
      </span>
    </div>
    <iframe src="/deck/" title="Presentación: Texto a voz con Gemini" allow="fullscreen" allowfullscreen></iframe>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: .75rem; }
    .bar {
      display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;
      padding: .6rem 1rem; border: var(--stroke) solid var(--line); border-radius: 999px; background: var(--surface); font-size: .85rem;
    }
    .hint { color: var(--muted); }
    kbd { font-family: var(--mono); border: 1.5px solid var(--line); border-radius: 6px; padding: 0 .35em; background: var(--p-yellow); font-size: .8em; }
    .links { display: flex; gap: .4rem; a { padding: .25rem .8rem; border: var(--stroke) solid var(--line); border-radius: 999px; text-decoration: none; color: var(--black); background: var(--surface); &:hover { background: var(--p-blue); } } }
    iframe {
      width: 100%; aspect-ratio: 16 / 9; max-height: calc(100vh - 11rem); border: var(--stroke) solid var(--line); border-radius: var(--radius);
      background: var(--black); box-shadow: var(--shadow);
    }
  `,
})
export class Tutorial {}

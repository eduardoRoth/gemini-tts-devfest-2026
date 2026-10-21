import { Component, computed, input, signal } from '@angular/core';

/** Collapsible, pretty-printed view of the JSON sent to the Interactions API. */
@Component({
  selector: 'app-request-preview',
  template: `
    <details class="request" [open]="open()" (toggle)="open.set($any($event.target).open)">
      <summary>
        <span>Cuerpo de la petición</span>
        <small>POST https://generativelanguage.googleapis.com/v1beta/interactions</small>
        <button type="button" class="copy" (click)="copy(); $event.preventDefault()">{{ copied() ? 'Copiado' : 'Copiar' }}</button>
      </summary>
      <pre><code>{{ json() }}</code></pre>
    </details>
  `,
  styles: `
    .request { margin-top: 1.25rem; border: 1px solid var(--line); border-radius: 12px; background: var(--surface-2); }
    summary { display: flex; align-items: center; gap: .75rem; padding: .7rem 1rem; cursor: pointer; font-weight: 600; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    summary::before { content: '▸'; color: var(--muted); transition: transform .15s; }
    details[open] summary::before { transform: rotate(90deg); }
    summary small { color: var(--muted); font-weight: 400; font-family: var(--mono); font-size: .75rem; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .copy { font-size: .75rem; }
    pre { margin: 0; padding: 0 1rem 1rem; overflow: auto; font-size: .8rem; line-height: 1.5; max-height: 360px; }
    code { font-family: var(--mono); color: var(--code); }
  `,
})
export class RequestPreview {
  readonly body = input.required<unknown>();
  protected readonly open = signal(false);
  protected readonly copied = signal(false);
  protected readonly json = computed(() => JSON.stringify(this.body(), null, 2));

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.json());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1500);
  }
}

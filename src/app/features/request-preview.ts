import { Component, computed, input, signal } from '@angular/core';

/** Collapsible, pretty-printed view of the JSON sent to the Interactions API. */
@Component({
  selector: 'app-request-preview',
  template: `
    <details class="request" [open]="open()" (toggle)="open.set($any($event.target).open)">
      <summary>
        <span>{{ title() }}</span>
        <small>POST https://generativelanguage.googleapis.com/v1beta/interactions</small>
        <button type="button" class="copy" (click)="copy(); $event.preventDefault()">{{ copied() ? 'Copiado' : 'Copiar' }}</button>
      </summary>
      <pre><code>{{ json() }}</code></pre>
    </details>
  `,
  styles: `
    .request { margin-top: 1.4rem; border: var(--stroke) solid var(--line); border-radius: var(--radius-sm); background: var(--surface-2); overflow: hidden; }
    summary { display: flex; align-items: center; gap: .75rem; padding: .7rem 1rem; cursor: pointer; font-weight: 700; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    summary::before { content: '{'; color: var(--yellow); font-weight: 700; font-size: 1.2rem; transition: transform .15s; }
    details[open] summary::before { transform: rotate(90deg); }
    summary small { color: var(--muted); font-weight: 500; font-family: var(--mono); font-size: .72rem; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .copy { font-size: .75rem; padding: .3rem .8rem; }
    pre { margin: 0; padding: .5rem 1rem 1rem; overflow: auto; font-size: .8rem; line-height: 1.5; max-height: 360px; border-top: var(--stroke) solid var(--line); background: var(--surface); }
    code { font-family: var(--mono); color: var(--code); background: none; padding: 0; }
  `,
})
export class RequestPreview {
  readonly body = input.required<unknown>();
  readonly title = input('Cuerpo de la petición');
  protected readonly open = signal(false);
  protected readonly copied = signal(false);
  protected readonly json = computed(() => JSON.stringify(this.body(), null, 2));

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.json());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1500);
  }
}

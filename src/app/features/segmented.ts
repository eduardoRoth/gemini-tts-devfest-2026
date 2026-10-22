import { Component, computed, input, model } from '@angular/core';
import { Listbox, Option } from '@angular/aria/listbox';

export interface SegmentOption {
  value: string;
  label: string;
  title?: string;
}

/** Two-or-more-way toggle built on @angular/aria's horizontal listbox. Arrow keys move the selection. */
@Component({
  selector: 'app-segmented',
  imports: [Listbox, Option],
  template: `
    <div
      ngListbox
      orientation="horizontal"
      selectionMode="follow"
      [value]="selectedValues()"
      (valueChange)="onChange($event)"
      [attr.aria-label]="label()"
      class="seg"
    >
      @for (o of options(); track o.value) {
        <div ngOption [value]="o.value" [label]="o.title ?? o.label" class="seg-opt" [title]="o.title ?? ''">{{ o.label }}</div>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .seg {
      display: inline-flex; padding: .2rem; gap: .2rem; border: var(--stroke) solid var(--line); border-radius: 999px; background: var(--surface);
      outline: none;
      &:focus-visible { box-shadow: 0 0 0 3px var(--p-blue); }
    }
    .seg-opt {
      min-width: 2.4rem; padding: .3rem .8rem; border-radius: 999px; text-align: center; font-weight: 700; cursor: pointer; user-select: none;
      color: var(--muted);
      &:hover { background: var(--p-yellow); color: var(--black); }
      &[aria-selected='true'] { background: var(--black); color: #fff; }
      &[data-active='true']:not([aria-selected='true']) { box-shadow: inset 0 0 0 2px var(--p-blue); }
    }
  `,
})
export class Segmented {
  readonly options = input.required<SegmentOption[]>();
  readonly value = model<string>('');
  readonly label = input('');

  protected readonly selectedValues = computed<string[]>(() => (this.value() ? [this.value()] : []));

  protected onChange(v: string[]): void {
    if (v[0] !== undefined && v[0] !== this.value()) this.value.set(v[0]);
  }
}

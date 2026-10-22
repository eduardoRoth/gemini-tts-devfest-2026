import { Component, computed, input, linkedSignal, model, signal } from '@angular/core';
import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { OverlayModule } from '@angular/cdk/overlay';

export interface SelectOption {
  value: string;
  label: string;
  /** Secondary text shown next to the label. */
  hint?: string;
}

/**
 * Select-only dropdown built from @angular/aria's combobox + listbox, positioned with the CDK overlay.
 * Keyboard: Enter/Space/ArrowDown open, arrows move, Enter/Space pick, Escape closes.
 */
@Component({
  selector: 'app-select',
  imports: [Combobox, ComboboxPopup, ComboboxWidget, Listbox, Option, OverlayModule],
  template: `
    <div
      ngCombobox
      #combobox="ngCombobox"
      [(expanded)]="expanded"
      [preserveContent]="true"
      class="select"
      [class.stacked]="stacked()"
      [class.open]="expanded()"
      [attr.aria-label]="label()"
    >
      <span class="select-value">
        @if (selected(); as o) {
          <span class="opt-label">{{ o.label }}</span>
          @if (o.hint) { <span class="opt-hint">{{ o.hint }}</span> }
        } @else {
          <span class="placeholder">{{ placeholder() }}</span>
        }
      </span>
      <span class="chevron" aria-hidden="true">▾</span>
    </div>

    <ng-template
      [cdkConnectedOverlay]="{ origin: combobox.element, usePopover: 'inline', matchWidth: true }"
      [cdkConnectedOverlayOpen]="expanded()"
    >
      <ng-template ngComboboxPopup [combobox]="combobox">
        <div class="popup">
          <div
            #listbox="ngListbox"
            ngListbox
            ngComboboxWidget
            [tabindex]="-1"
            focusMode="activedescendant"
            selectionMode="explicit"
            [(value)]="selectedValues"
            [activeDescendant]="listbox.activeDescendant()"
            (click)="commit()"
            (keydown.enter)="commit()"
            (keydown.space)="commit()"
          >
            @for (o of options(); track o.value) {
              <div ngOption [value]="o.value" [label]="o.label" class="option" [class.stacked]="stacked()">
                <span class="opt-label">{{ o.label }}</span>
                @if (o.hint) { <span class="opt-hint">{{ o.hint }}</span> }
              </div>
            }
          </div>
        </div>
      </ng-template>
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .select {
      display: flex; align-items: center; gap: .5rem; cursor: pointer; user-select: none;
      padding: .55rem .8rem; border: var(--stroke) solid var(--line); border-radius: var(--radius-sm); background: var(--surface);
      &:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--p-blue); }
      &.open { border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
      &[aria-disabled='true'] { opacity: .5; cursor: not-allowed; }
    }
    .select-value { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: .45rem; overflow: hidden; }
    .stacked .select-value, .option.stacked { flex-direction: column; align-items: stretch; gap: .05rem; }
    .stacked .opt-hint, .option.stacked .opt-hint { font-size: .78rem; line-height: 1.3; }
    .option.stacked .opt-hint { white-space: normal; }
    .select.stacked { padding: .45rem .8rem; }
    .opt-label { font-weight: 700; white-space: nowrap; }
    .opt-hint { color: var(--muted); font-size: .8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .placeholder { color: #9aa0a6; }
    .chevron { flex: none; transition: transform .15s; .open & { transform: rotate(180deg); } }
    .popup {
      background: var(--surface); border: var(--stroke) solid var(--line); border-top: none;
      border-radius: 0 0 var(--radius-sm) var(--radius-sm); box-shadow: var(--shadow); overflow: hidden;
    }
    [ngListbox] { max-height: 280px; overflow: auto; outline: none; }
    .option {
      display: flex; align-items: baseline; gap: .45rem; padding: .5rem .8rem; cursor: pointer;
      &[data-active='true'] { background: var(--p-yellow); }
      &[aria-selected='true'] { background: var(--yellow); }
      &[aria-selected='true'][data-active='true'] { background: var(--h-yellow); }
    }
  `,
})
export class Select {
  readonly options = input.required<SelectOption[]>();
  readonly value = model<string>('');
  readonly label = input('');
  readonly placeholder = input('Elegir…');
  /** Show the hint as a subtitle under the label instead of inline. */
  readonly stacked = input(false);

  protected readonly expanded = signal(false);
  protected readonly selectedValues = linkedSignal<string[]>(() => (this.value() ? [this.value()] : []));
  protected readonly selected = computed(() => this.options().find((o) => o.value === this.value()));

  protected commit(): void {
    const v = this.selectedValues()[0];
    if (v !== undefined && v !== this.value()) this.value.set(v);
    this.expanded.set(false);
  }
}

import { Component, computed, input } from '@angular/core';
import { avatarFor } from '../core/avatar';

/** A small sticker-style face built from a seed. Same seed, same face. */
@Component({
  selector: 'app-avatar',
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 64 64" role="img" [attr.aria-label]="'Avatar de ' + name()">
      <circle cx="32" cy="32" r="30" [attr.fill]="spec().bg" stroke="#1e1e1e" stroke-width="3" />
      <text x="50" y="22" font-size="22" font-weight="700" text-anchor="middle" [attr.fill]="spec().glyphColor" [attr.transform]="'rotate(' + spec().tilt + ' 50 22)'">{{ spec().glyph }}</text>
      <text x="32" y="34" font-size="13" font-weight="700" text-anchor="middle" fill="#1e1e1e" font-family="ui-monospace, monospace">{{ spec().eyes }}</text>
      <text x="32" y="50" font-size="15" font-weight="700" text-anchor="middle" fill="#1e1e1e">{{ spec().mouth }}</text>
    </svg>
  `,
  styles: `:host { display: inline-flex; line-height: 0; }`,
})
export class Avatar {
  readonly seed = input.required<string>();
  readonly name = input('');
  readonly size = input(40);
  protected readonly spec = computed(() => avatarFor(this.seed()));
}

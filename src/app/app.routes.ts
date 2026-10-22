import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tutorial' },
  { path: 'tutorial', loadComponent: () => import('./features/tutorial').then((m) => m.Tutorial), title: 'Tutorial · Gemini TTS' },
  { path: 'playground', loadComponent: () => import('./features/playground').then((m) => m.Playground), title: 'Playground · Gemini TTS' },
  { path: '**', redirectTo: 'tutorial' },
];

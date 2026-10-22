/** Deterministic, seed-based avatar bits so a speaker keeps the same face until you reroll it. */

const COLORS = ['#c3ecf6', '#ccf6c5', '#ffe7a5', '#f8d8d8', '#57caff', '#5cdb6d', '#ffd427', '#ff7daf'];
const GLYPHS = ['{', '}', '#', '*', '/', '<', '>', ';', '+', '×', '"', '='];
const EYES = ['• •', '◠ ◠', '- -', '◉ ◉', '> <', '^ ^'];
const MOUTHS = ['◡', '—', 'ᴗ', '○', '⌣', 'ω'];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface AvatarSpec {
  bg: string;
  glyph: string;
  glyphColor: string;
  eyes: string;
  mouth: string;
  tilt: number;
}

export function avatarFor(seed: string): AvatarSpec {
  const h = hash(seed);
  const pick = <T>(arr: T[], shift: number) => arr[(h >>> shift) % arr.length];
  const bg = pick(COLORS, 0);
  return {
    bg,
    glyph: pick(GLYPHS, 4),
    glyphColor: pick(['#4285f4', '#34a853', '#f9ab00', '#ea4335'], 8),
    eyes: pick(EYES, 12),
    mouth: pick(MOUTHS, 16),
    tilt: ((h >>> 20) % 21) - 10,
  };
}

export function randomSeed(): string {
  return Math.random().toString(36).slice(2, 10);
}

import { defineConfig, presetWind3, type CSSObject } from 'unocss';

// The theme maps only to the CSS-variable tokens defined in the catalog (src/index.html).
// extendTheme returns a new theme, so the preset's own colors, spacing, radius and
// font sizes are replaced, not extended.

const colors = {
  bg: 'var(--bg)',
  surface: 'var(--surface)',
  fg: 'var(--fg)',
  'fg-2': 'var(--fg-2)',
  line: 'var(--line)',
  chip: 'var(--chip)',
  accent: 'var(--accent)',
  'on-accent': 'var(--on-accent)',
  'accent-soft': 'var(--accent-soft)',
  ok: 'var(--ok)',
  warn: 'var(--warn)',
  ng: 'var(--ng)',
  'on-ng': 'var(--on-ng)',
};

const spacing = {
  1: 'var(--space-1)',
  2: 'var(--space-2)',
  3: 'var(--space-3)',
  4: 'var(--space-4)',
  5: 'var(--space-5)',
  6: 'var(--space-6)',
};

const borderRadius = {
  sm: 'var(--radius-sm)',
  md: 'var(--radius-md)',
  full: 'var(--radius-full)',
};

// [size, {}] sets font-size only; a plain string would also set line-height: 1.
const size = (token: string): [string, CSSObject] => [token, {}];
const fontSize = {
  xs: size('var(--text-xs)'),
  sm: size('var(--text-sm)'),
  md: size('var(--text-md)'),
  lg: size('var(--text-lg)'),
};

// Utilities whose value would not come from the theme above. The preset still turns
// steps that are not theme keys into literal values (p-7 -> 1.75rem, w-10 -> 2.5rem,
// rounded -> .25rem, text-13 -> 3.25rem), so those are blocked here. Blocked
// utilities generate no CSS.
const spacingUtility =
  /^-?(?:[pm][xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|translate-[xy]|scroll-[mp][xytrblse]?)-(.+)$/;
const spacingAllowed = new Set([...Object.keys(spacing), '0', 'auto', 'reverse']);
const sizingUtility = /^(?:min-|max-)?(?:w|h|size|block|inline)-(.+)$/;
const sizingAllowed = new Set(['0', 'auto', 'full', 'min', 'max', 'fit', 'none']);
const radiusUtility = /^rounded(?:-(?:t|r|b|l|s|e|tl|tr|bl|br|ss|se|es|ee|x|y))?(?:-(.+))?$/;
const radiusAllowed = new Set(Object.keys(borderRadius));

function offTheme(selector: string): boolean {
  // Arbitrary values (p-[13px]) and CSS-variable shortcuts (p-$foo).
  if (/[[\]$]/.test(selector)) return true;
  // Literal color shortcuts (bg-hex-333, bg-#333, bg-rgb-...).
  if (/-(?:hex-|#|rgba?-|hsla?-)/.test(selector)) return true;
  // Font sizes as numbers or lengths (text-13, text-1.2rem, text-px, text-size-...).
  if (/^text-(?:[\d.]|px$|size-)/.test(selector)) return true;
  let m = selector.match(radiusUtility);
  if (m) return !radiusAllowed.has(m[1] ?? '');
  m = selector.match(spacingUtility);
  if (m) return !spacingAllowed.has(m[1]);
  m = selector.match(sizingUtility);
  if (m) return !sizingAllowed.has(m[1]);
  return false;
}

export default defineConfig({
  presets: [presetWind3()],
  extendTheme: (theme) => ({ ...theme, colors, spacing, borderRadius, fontSize }),
  blocklist: [[offTheme, { message: 'Use a theme key (a mono-kit token); this value is not from the theme.' }]],
});

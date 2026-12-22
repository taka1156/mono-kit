import { defineConfig, presetWind3, type CSSObject } from 'unocss';

// [size, {}] sets font-size only; a plain string would also set line-height: 1.
const fontSize = (token: string): [string, CSSObject] => [token, {}];

// The theme maps only to the CSS-variable tokens defined in the catalog (src/index.html).
// extendTheme returns a new theme, so the preset's own colors, spacing, radius and
// font sizes are replaced, not extended.
export default defineConfig({
  presets: [presetWind3()],
  extendTheme: (theme) => ({
    ...theme,
    colors: {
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
    },
    spacing: {
      1: 'var(--space-1)',
      2: 'var(--space-2)',
      3: 'var(--space-3)',
      4: 'var(--space-4)',
      5: 'var(--space-5)',
      6: 'var(--space-6)',
    },
    borderRadius: {
      sm: 'var(--radius-sm)',
      md: 'var(--radius-md)',
      full: 'var(--radius-full)',
    },
    fontSize: {
      xs: fontSize('var(--text-xs)'),
      sm: fontSize('var(--text-sm)'),
      md: fontSize('var(--text-md)'),
      lg: fontSize('var(--text-lg)'),
    },
  }),
});

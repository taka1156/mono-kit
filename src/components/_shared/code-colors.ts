import { css } from 'lit';

// Syntax colors for code, as CSS variables, shared by mk-code and mk-prose. The names follow
// Shiki's CSS variables theme with the prefix `--code-` (createCssVariablesTheme({ variablePrefix:
// '--code-' })), so Shiki's output and mk-code's own `.k` / `.s` / `.m` read the same values.
// One accent for keywords and links, gray for comments and punctuation, a tone halfway between
// the text color and gray for strings, and the text color for everything else. The status colors (--ok and the rest) are left out, so no accent
// preset collides with them.
export const codeColors = css`
  --code-foreground: var(--fg);
  --code-background: var(--chip);
  --code-token-keyword: var(--accent);
  --code-token-link: var(--accent);
  --code-token-string: color-mix(in srgb, var(--fg) 50%, var(--fg-2));
  --code-token-string-expression: color-mix(in srgb, var(--fg) 50%, var(--fg-2));
  --code-token-comment: var(--fg-2);
  --code-token-punctuation: var(--fg-2);
  --code-token-constant: var(--fg);
  --code-token-function: var(--fg);
  --code-token-parameter: var(--fg);
`;

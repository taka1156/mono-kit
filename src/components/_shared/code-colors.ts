import { css } from 'lit';

// Syntax colors for code, as CSS variables, shared by mk-code and mk-prose. The names follow
// Shiki's CSS variables theme with the prefix `--code-` (createCssVariablesTheme({ variablePrefix:
// '--code-' })), so Shiki's output and mk-code's own `.k` / `.s` / `.m` read the same values.
// One accent for keywords and links, the ok color for strings, gray for comments and
// punctuation, and the text color for everything else.
export const codeColors = css`
  --code-foreground: var(--fg);
  --code-background: var(--chip);
  --code-token-keyword: var(--accent);
  --code-token-link: var(--accent);
  --code-token-string: var(--ok);
  --code-token-string-expression: var(--ok);
  --code-token-comment: var(--fg-2);
  --code-token-punctuation: var(--fg-2);
  --code-token-constant: var(--fg);
  --code-token-function: var(--fg);
  --code-token-parameter: var(--fg);
`;

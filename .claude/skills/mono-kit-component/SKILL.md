---
name: mono-kit-component
description: Rules for creating or changing a mono-kit UI component so it matches the existing look. Use whenever adding a component, editing component CSS, or adding tokens.
---

# mono-kit component rules

## Color
- Use only these tokens: `--bg`, `--surface`, `--fg`, `--fg-2`, `--line`, `--chip`, `--accent`, `--on-accent`, `--accent-soft`, `--ok`, `--warn`, `--ng`.
- Never write a literal color (no hex, rgb, named colors) inside a component.
- Make tints with `color-mix()` from a token: backgrounds 8–14%, borders 35–40%.
- Status colors (`--ok`, `--warn`, `--ng`) stay separate from the accent.
- A component's colors change only by switching the presets that `tokens.css` defines: `data-theme` (light / dark) and `data-accent` (one of the accent presets). Switching them is the consuming site's job, e.g. from a settings page; a component that offers the choice (`mk-theme-toggle`, `mk-accent-picker`) only reports the pick. A component never sets a color any other way.
- `mk-accent` is the one component that reads a preset pair (`--ac-d` / `--ac-l`): it puts its `value` in its own `data-accent` so `tokens.css` colors the swatch.

## Accent usage
- One emphasis per component.
- Selected state: accent text + `--accent-soft` background, or a 2px inset accent line at the bottom.
- Hover: change the border or the text to `--accent`.

## Variants and states
- Modifier classes or attributes set a component-local variable (e.g. `--pc`, `--cc`, `--mc`); the component body reads only that variable.

## Scale tokens
- Spacing, radius and font size come from scale tokens (`--space-1`…`--space-6`, `--radius-sm` / `--radius-md` / `--radius-full`, `--text-xs`…`--text-lg`). No literal values.
- Containers use `--radius-md`, controls `--radius-sm`, pills and meters `--radius-full`.
- If a needed step is missing, add it to the tokens first, then use it.

## Shape and type
- Surfaces: `--surface` with a 1px `--line` border.
- Body text uses `--font`; labels, tabs, nav, tags, table headers and URLs use `--mono`, bold and small.
- Interactive targets are at least 36px high (inputs 44px). Input text is 16px.
- Widths use `min(100%, Npx)`; no fixed widths.

## Web Component API
- Tag names use the `mk-` prefix (e.g. `mk-button`).
- Variants and sizes are attributes (`variant="primary"`, `size="sm"`). Content comes in through slots.
- Use one fixed event naming pattern across components.
- Consumers may override only CSS variables and `::part()`. Do not rely on, or expose, internal structure otherwise.

## No external resources
- Components never load fonts, images or other external resources. Fonts are referenced via `--font` / `--mono`; loading is the consuming site's job.
- The one exception is opt-in: `mk-link-card` with `ogp-origin` reads the OGP API (`/api/ogp`) of the mono-kit server the consumer names, and shows the image it returns. Without that attribute it loads nothing.

## Accessibility
- Tie visual state to `aria-pressed`, `aria-selected` or `aria-current`.
- `:focus-visible` uses an accent outline.
- Stop animations under `prefers-reduced-motion: reduce`.
- Text contrast must be at least 4.5:1 against its background for all 7 accent presets in both light and dark.

## Definition of done
- The component is added to the catalog (a story in `apps/frontend/src/app/stories.tsx`).
- It is added to the snapshot case list for light and dark (`apps/frontend/tests/visual/cases.ts`).
- Wording and sample content are generic (no site- or repo-specific names; use example.com-style samples).
- Stylelint passes (`pnpm lint:css`).

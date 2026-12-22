# mono-kit

[日本語](README.ja.md)

A general-purpose set of UI components built on "monochrome + one accent".

The repository currently holds a single catalog page (`src/index.html`) that shows each component and lets you switch its variants and states, storybook-style. Nothing is published to npm yet.

## Principles

- Monochrome base with one accent color. Everything that uses color for emphasis uses the same `--accent`.
- Dark and light are both supported (`light-dark()` with `color-scheme`).
- Components only reference CSS variables. They never fix colors themselves.
- The consuming site is free to fix the values (for example, set `--accent` on `:root`, or pick one `data-accent` preset).
- Status colors (`--ok`, `--warn`, `--ng`) are kept separate from the accent so states stay distinguishable.

## Tokens (CSS variables)

| Variable | Use |
| --- | --- |
| `--bg` | Page background |
| `--surface` | Panels, cards, bars |
| `--fg` | Main text |
| `--fg-2` | Secondary text |
| `--line` | Borders and dividers |
| `--chip` | Subtle fills (tags, tracks, code) |
| `--accent` | The one accent color |
| `--on-accent` | Text on an accent fill |
| `--accent-soft` | Accent at 14% (hover, selected backgrounds) |
| `--ok` / `--warn` / `--ng` | Status colors |
| `--on-ng` | Text on a `--ng` fill |
| `--space-1` … `--space-6` | Spacing (2 / 4 / 8 / 12 / 16 / 24px) |
| `--radius-sm` / `--radius-md` / `--radius-full` | Corner radius (8px / 10px / 999px); `--radius` equals `--radius-md` |
| `--text-xs` … `--text-lg` | Font size (.75rem / .85rem / 1rem / 1.4rem) |
| `--font` / `--mono` | Body and monospace fonts |

`--accent` is built from `--ac-d` (dark) and `--ac-l` (light), so a site can override either the pair or `--accent` directly.

## Accent presets

Set `data-accent` on `<html>` to pick one of 8 presets (dark / light):

| Preset | Dark | Light |
| --- | --- | --- |
| `cyan` | `#00d4ff` | `#0077b6` |
| `mint` | `#3ddc97` | `#0f7a50` |
| `amber` | `#ffb454` | `#a15c00` |
| `lavender` | `#b392f0` | `#6f42c1` |
| `sky` | `#79c0ff` | `#0969da` |
| `coral` | `#ff7b72` | `#c0362c` |
| `pink` | `#ff79c6` | `#b5307a` |
| `lime` | `#c3e88d` | `#4d7a12` |

Set `data-theme="light"` or `data-theme="dark"` on `<html>` to force a mode; leave it out to follow the OS.

## Components in the catalog

Button, Link, Heading, Text, Status pill, Tag, Callout, Panel, Tabs, Meter, Link card, Feed list, Nav, Loading, Theme toggle, Code block, Table, Input, Textarea, Select, Checkbox, Radio group, Switch.

The classes (`c-btn`, `c-pill`, `c-meter`, ...) and their CSS live inside `src/index.html` for now.

## Opening the catalog

- Locally: open `src/index.html` in a browser. No build step.
- Online: the GitHub Actions workflow `.github/workflows/pages.yml` publishes only `src/index.html` to GitHub Pages on every push to `master` that changes it (or when run by hand). Pages must be set to "GitHub Actions" as its source in the repository settings.

The catalog loads Noto Sans JP and JetBrains Mono from Google Fonts. The theme, accent and control values you choose are kept in `localStorage`. The page content is sample text.

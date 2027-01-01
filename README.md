# mono-kit

[日本語](README.ja.md)

A general-purpose set of UI components built on "monochrome + one accent".

The components are Lit Web Components in `packages/mono-kit/src/components/` (one folder per component, `mk-*` tags). The catalog page (`/catalog`; `apps/frontend/src/catalog.html` holds only the head and the script; the page, its stories and logic are in `apps/frontend/src/app/`, written in `hono/jsx/dom`) shows each component and lets you switch its variants and states, storybook-style. Nothing is published to npm yet.

## Repository layout

A pnpm workspace (`pnpm-workspace.yaml`; the pnpm version is pinned in `packageManager` in `package.json`). The commands use `vp` from [Vite+](https://viteplus.dev/) (the devcontainer has it). Run `vp install` once at the top, then the commands below from the top as well.

| Folder | Package | Contents |
| --- | --- | --- |
| `packages/mono-kit/` | `mono-kit` | The components, `src/tokens.css`, the docs metadata (`src/catalog/`) the OGP API handler (`src/ogp/`, `mono-kit/ogp`) and the distribution build (`scripts/`). Lit, `@lit/react` and cheerio are bundled; `react` and `hono` are optional peer dependencies |
| `apps/frontend/` | `@mono-kit/frontend` | The pages (Vite, `hono/jsx/dom`): the catalog (with marked, marked-alert, Shiki) and the OGP API sample page, and the Playwright tests |
| `apps/backend/` | `@mono-kit/backend` | The Cloudflare Worker (Hono, the OGP API `/api/ogp` from `mono-kit/ogp`) and the site build that puts the catalog and the distribution together |

The catalog bundles the components from the `mono-kit` package's sources (`import 'mono-kit'`, `mono-kit/tokens.css`). The site build uses the package's docs tools (`mono-kit/kit/*`) for `_headers`.

| Command | Does |
| --- | --- |
| `vp run dev` | Vite dev server for the catalog |
| `vp run build` | The whole site into `apps/backend/dist-site/` (see [Distribution for AI agents](#distribution-for-ai-agents)) |
| `vp run preview` | Serves the catalog built into `apps/frontend/dist/` (after `vp run build`) |
| `vp check` | Formatting, lint and type checks (`vp check --fix` fixes what it can) |
| `vp run lint:css` | Stylelint on the component styles and the catalog's HTML and CSS |
| `vp run test:visual` | Playwright tests (see [Visual snapshot tests](#visual-snapshot-tests)) |
| `vp run test`, `vp run dev:backend` | Tests (the OGP API and the Worker's routes included), and wrangler dev (after `vp run build`) |

## Principles

- Monochrome base with one accent color. Everything that uses color for emphasis uses the same `--accent`.
- Dark and light are both supported (`light-dark()` with `color-scheme`).
- Components only reference CSS variables. They never fix colors themselves.
- The consuming site is free to fix the values (for example, set `--accent` on `:root`, or pick one `data-accent` preset).
- Status colors (`--ok`, `--warn`, `--ng`) are kept separate from the accent so states stay distinguishable.

## Tokens (CSS variables)

They are defined in `packages/mono-kit/src/tokens.css`, which the catalog and the distribution build share.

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

Set `data-accent` on `<html>` to pick one of 7 presets (dark / light):

| Preset | Dark | Light |
| --- | --- | --- |
| `teal` | `#4fd8d0` | `#0e7470` |
| `cyan` | `#00d4ff` | `#006aa3` |
| `sky` | `#79c0ff` | `#0969da` |
| `indigo` | `#9aa8ff` | `#4a4fd0` |
| `lavender` | `#b392f0` | `#6f42c1` |
| `orchid` | `#e08cf5` | `#9b2ba8` |
| `pink` | `#ff79c6` | `#b5307a` |

Set `data-theme="light"` or `data-theme="dark"` on `<html>` to force a mode; leave it out to follow the OS.

## Components in the catalog

| Component | Tag |
| --- | --- |
| Button | `mk-button` (an icon in `slot="icon"`, icon-only with `label`, `loading`) |
| Link | `mk-link` (`slot="icon"` for an icon; with only an icon it is a square icon link named by `label`) |
| Heading | `mk-heading` (wraps a heading element) |
| Text | `mk-text` |
| Status pill | `mk-pill` |
| Tag | `mk-tag` (put an `a` inside to make it a tag-shaped link; `aria-current` on the `a` marks the current one; an icon goes in `slot="icon"`) |
| Callout | `mk-callout` |
| Panel | `mk-panel` |
| Tabs | `mk-tabs` with `mk-tab` (`frame="none"` drops the frame inside another surface) |
| Meter | `mk-meter` |
| Seek bar | `mk-seek` (a seek bar on a range input; `mk-input` while it moves, `mk-change` when let go) |
| Link card | `mk-link-card` |
| Feed list | `mk-feed` with `mk-feed-item` (`slot="empty"` is shown while there are no items) |
| Nav | `mk-nav` (wraps links; `variant="pill"` fills the current link with the accent; `frame="none"` drops the frame inside a header or drawer) |
| App bar | `mk-app-bar` (site header: `slot="brand"`, the default slot for the nav, `slot="actions"`, `slot="menu"`; narrower than `collapse` it hides the nav and shows the menu button; `sticky`) |
| Table of contents | `mk-toc` (wraps links to headings; the link of the heading being read gets `aria-current="location"`; `data-level="3"` indents) |
| Menu button | `mk-menu-button` (three-line icon; `expanded` turns it into an ×) |
| List | `mk-list` with `mk-list-item` |
| Loading | `mk-loading` |
| Theme toggle | `mk-theme-toggle` |
| Accent picker | `mk-accent-picker` with `mk-accent` (swatches of the `data-accent` presets; switching the page is the consumer's job) |
| Code block | `mk-code` (colors from the `--code-*` variables; Shiki's inline output can go inside) |
| Table | `mk-table` (wraps a table element; `aria-sort` on a `th` draws the sort arrow, `data-num` right-aligns numbers, `data-actions` on the last cell lines up row buttons at the right) |
| Field | `mk-field` (lays out a label, a control, a hint and an error; `required` draws the required mark) |
| Dialog | `mk-dialog` (a modal on a native `<dialog>`; `placement` start / end / bottom for a drawer or a sheet) |
| Popover | `mk-popover` (a native popover next to a trigger in `slot="trigger"`; `placement` bottom / bottom-end / top / top-end / left / right) |
| Dropdown menu | `mk-dropdown` with `mk-menu-item` (`<hr>` between groups) |
| Toast | `mk-toast` in `mk-toast-region` (the region is the fixed, read-out stack; the consumer adds and removes toasts) |
| Accordion | `mk-accordion` (wraps native `details` elements; a shared `name` keeps one open) |
| Empty state | `mk-empty` |
| Card | `mk-card` (a content card, not a link: an image in `slot="image"`, `slot="title"`, `slot="meta"`, body text inside and buttons in `slot="actions"`; it fills its container, e.g. a grid cell) |
| Prose | `mk-prose` (styles rich HTML written inside, such as rendered Markdown: h2–h4, p, a, lists, blockquote, code, pre, img, table, hr, and GFM's task lists, strikethrough, alerts, details and Shiki code blocks; see [Markdown with marked and Shiki](#markdown-with-marked-and-shiki)) |
| Avatar | `mk-avatar` (wraps an `img` and crops it to a circle; `size` sm / md / lg) |
| Splash | `mk-splash` (a full-viewport overlay that centers an `img`, `picture` or `svg` and fits it in the viewport; `close()` plays the exit, then fires `mk-close`; when to show or close it is the consumer's job) |
| Input | `mk-input` in `mk-field` |
| Textarea | `mk-textarea` in `mk-field` |
| Select | `mk-select` in `mk-field` |
| Checkbox | `mk-checkbox` |
| Radio group | `mk-radio-group` with `mk-radio` |
| Switch | `mk-switch` |

Import `packages/mono-kit/src/components/index.ts` (in this workspace, `import 'mono-kit'`) to register all of them. Variants and states are attributes (each also a property that reflects to its attribute, with a named default such as `variant="plain"`), content goes in through slots, and only CSS variables and `::part()` are meant for overriding. Form controls keep the native element in the light DOM, written by the consumer (for example `<mk-field><label for="a">Name</label><mk-input><input id="a"></mk-input><span slot="hint">Hint</span></mk-field>`), so they take part in forms. Each file's top comment shows its markup. Components fire events named `mk-<what happened>` (bubbling, composed), for now `mk-change` from `mk-tabs` and `mk-list`, `mk-close` from `mk-dialog` and `mk-toast`, `mk-toggle` from `mk-popover` and `mk-dropdown`, `mk-select` from `mk-dropdown`, `mk-change` from `mk-toc` (the heading being read changed), and `mk-change` from `mk-theme-toggle` (it flips its own `theme`; the page sets `data-theme`). Each component lists the events it fires in `static events` on its class.

## Markdown with marked and Shiki

mono-kit does not bundle a Markdown parser or a highlighter. The page renders GFM Markdown with [marked](https://marked.js.org/), [marked-alert](https://github.com/bent10/marked-extensions/tree/main/packages/alert) and [Shiki](https://shiki.style/), and puts the HTML inside `<mk-prose>`, which styles what they write:

- marked (GFM is on by default): headings, text, tables, links, inline code, task-list checkboxes and `~~strikethrough~~`. Raw `<details>` in the Markdown gets the look of an `mk-accordion` item.
- marked-alert: `> [!NOTE]` and the other GFM alerts become `div.markdown-alert`, with the `mk-callout` colors (note → info, tip and important → point, warning → warn, caution → danger).
- Shiki: use `createCssVariablesTheme({ variablePrefix: '--code-' })`. Its output then reads the `--code-foreground`, `--code-background` and `--code-token-*` variables that `mk-prose` and `mk-code` set from the tokens (keywords and links in the accent, comments and punctuation in `--fg-2`, strings halfway between `--fg` and `--fg-2`, the rest in `--fg`). For `mk-code`, call `codeToHtml` with `structure: 'inline'` and put the spans inside.
- OGP cards are outside GFM: the page turns a link into `mk-link-card` itself.

marked does not sanitize HTML, so run untrusted Markdown through a sanitizer such as DOMPurify. The catalog's Prose story is a working example: `apps/frontend/src/app/markdown.ts` imports Shiki piece by piece (`shiki/core`, the JavaScript regex engine and each language) and loads it only when the Markdown has a fenced code block. marked, marked-alert and Shiki are dependencies of `apps/frontend` only; they are not in the `mono-kit` package or the distribution.

## Opening the catalog

- Locally: run `vp run dev` for the Vite dev server (the page imports TypeScript, so opening the file directly does not work).
- Build: `vp run build` also writes the catalog to `apps/frontend/dist/`; `vp run preview` serves it.
- Online: the Worker serves the catalog at `/catalog` of the site, built by `vp run build`; the site's top page (`/`, `apps/frontend/src/index.html` + `src/top/`) introduces mono-kit and links to the pages. On the first visit it shows a splash (the OGP image as an animated SVG) that fades out by itself; `?debug=true` shows it every time. An old catalog URL `/?component=…` is sent on to `/catalog` (see [Worker and OGP API](#worker-and-ogp-api)).

The catalog loads Noto Sans JP and M PLUS 1 Code from Google Fonts. The theme, accent and control values you choose are kept in `localStorage`. The page content is sample text.

## Distribution for AI agents

`vp run build` writes `apps/backend/dist-site/` (not in Git), laid out for Workers Assets: the pages (top page, catalog) at the top and the distribution files under `cp/`, so one site serves both. It runs `apps/backend/scripts/build-site.mjs`, which builds in this order:

1. The distribution (`packages/mono-kit`, into its `dist/`) and the catalog (`apps/frontend`, into its `dist/`). They do not depend on each other; both get the same `SITE_URL`.
2. Then it copies the catalog to `dist-site/`, the distribution to `dist-site/cp/`, and writes `dist-site/_headers`.

| Path | Contents |
| --- | --- |
| `/`, `/catalog`, `/ogp` | The top page, the catalog and the OGP API sample page (the catalog's build in `apps/frontend/dist/`, with `SITE_URL` set) |
| `/cp/components.js` | Loading it registers all `mk-*` elements. It imports each component from `/cp/chunks/` |
| `/cp/mk-*.js` | One component each (`/cp/mk-tabs.js` registers `mk-tabs` and `mk-tab`), loading only its own chunk and the chunks it needs |
| `/cp/chunks/` | The modules the files above import: one per component, and the shared ones (`shared-*.js` holds Lit and the code the components share). Their names carry a hash that changes between builds, so load `components.js` or `mk-*.js`, not a chunk |
| `/cp/tokens.css` | Copy of `packages/mono-kit/src/tokens.css` |
| `/cp/catalog.md`, `/cp/examples.md` | Every component's API and example, and finished screen examples (dashboard, form, list, settings) |
| `/cp/custom-elements.json` | Custom Elements Manifest |
| `/cp/data.json` | The docs data the files above are made from (also read by the catalog's tests) |
| `/_headers` | CORS and `no-cache` on `/cp/*` |

The docs are in Japanese. Attributes, properties, events, slots and parts are read from the component code (`packages/mono-kit/scripts/kit/api.ts`); what the code cannot say (purpose, when to use, examples, pitfalls) is in `packages/mono-kit/src/catalog/components.ts`, and the screen examples are in `packages/mono-kit/src/catalog/patterns.ts`. The build fails when a registered tag has no metadata or the examples use a tag, attribute, value or event that does not exist; `.github/workflows/kit.yml` runs it on every pull request. The public site defaults to `https://mono-kit.taka1156.site/` and can be changed with `SITE_URL`. The build needs Node 22.18 or later (it runs TypeScript files directly).

### Package (GitHub Release)

Pushing a tag `vX.Y.Z` (with git, or by publishing a release with a new tag on GitHub) runs `.github/workflows/release.yml`: it fails unless the tag matches `version` in `packages/mono-kit/package.json`, builds `packages/mono-kit` and attaches the packed `mono-kit-X.Y.Z.tgz` to the release, creating it when it does not exist yet. The package holds the files of `/cp/` (`components.js`, `mk-*.js`, `chunks/`, `tokens.css` and the docs), the React and Hono wrappers (`react/`, `hono/` and the chunks only they import), `oxlint.js`, `ogp.js` (the OGP API, not served at `/cp/`) and the type declarations in `dist-types/`: `components.d.ts`, emitted by vp pack (the component classes exported from `src/components/index.ts` and the `HTMLElementTagNameMap` entry each component file declares; the build fails when a registered tag has no entry), and those of the per-component entries, the React and Hono wrappers and the OGP API (`mk-*.d.ts`, `react/`, `hono/`, `ogp.d.ts`), also from vp pack; its `publishConfig.exports` point at them, while the workspace keeps using the sources.

A project with a build puts the release URL in its dependencies:

```json
"mono-kit": "https://github.com/taka1156/mono-kit/releases/download/v0.5.0/mono-kit-0.5.0.tgz"
```

`react` (17, 18 or 19) and `hono` (5) are optional peer dependencies: install the one whose wrappers you use. Lit and `@lit/react` are bundled in the package, and cheerio in `mono-kit/ogp` only.

The package has 9 entries. `mono-kit`, `mono-kit/hono` and `mono-kit/react` hold every component; add `/mk-<component>` (the component's folder name in `src/components/`, such as `mk-tabs`) to any of them for one component. A tag defined with another component, such as `mk-tab` with `mk-tabs` or `mk-menu-item` with `mk-dropdown`, has no entry of its own and comes with that component's.

| Entry | Contents |
| --- | --- |
| `mono-kit` | Every component (registers all `mk-*` elements) |
| `mono-kit/mk-*` | One component (`mono-kit/mk-tabs`) |
| `mono-kit/tokens.css` | The tokens |
| `mono-kit/hono` | Every Hono wrapper |
| `mono-kit/hono/mk-*` | One component's Hono wrappers (`mono-kit/hono/mk-tabs`) |
| `mono-kit/react` | Every React wrapper |
| `mono-kit/react/mk-*` | One component's React wrappers (`mono-kit/react/mk-tabs`) |
| `mono-kit/oxlint` | The oxlint plugin |
| `mono-kit/ogp` | The OGP API handler that `mk-link-card` reads with `ogp-origin` (servers only) |

#### Every component

Import it in the browser entry only (loading it registers the `mk-*` elements, so not on the server side of SSG):

```ts
import "mono-kit";
import "mono-kit/tokens.css";
```

`import "mono-kit"` also types `querySelector("mk-…")` and the element properties and methods, and exports the component classes and each component's event map (`MkTabsEvents` and the rest: the `detail` of each `mk-*` event it fires).

#### Some components only

`mono-kit/mk-<component>` registers that component and its child tags only (`mono-kit/mk-tabs` registers `mk-tabs` and `mk-tab`), and exports its classes as `Mk…Element` and its event map. Like `mono-kit`, import it in the browser entry only:

```ts
import "mono-kit/mk-tabs";
import type { MkTabsElement, MkTabsEvents } from "mono-kit/mk-tabs";
```

#### Hono (hono/jsx)

`mono-kit/hono` has a wrapper for every tag (`mk-tabs` → `MkTabs`), and `mono-kit/hono/mk-<component>` those of one component:

```tsx
import { MkTab, MkTabs } from "mono-kit/hono";

<MkTabs label="Views" onChange={(event) => console.log(event.detail.index)}>
  <MkTab selected>One</MkTab>
  <MkTab>Two</MkTab>
</MkTabs>
```

A wrapper takes the component's attributes as typed props, the standard attributes (`class`, `slot`, `aria-*` and the rest) and one handler per event (`mk-change` → `onChange`), whose `event.detail` is typed from the event map. Resolved with the `browser` condition (a browser build with `hono/jsx/dom`), a wrapper registers its elements; otherwise (Node, Workers) it renders only the tag and its attributes and never loads the element classes, so it can be used on the server side too.

#### React

`mono-kit/react` and `mono-kit/react/mk-<component>` have the same wrappers for React, made with `@lit/react` in the browser:

```tsx
import { MkTab, MkTabs } from "mono-kit/react";

<MkTabs label="Views" onChange={(event) => console.log(event.detail.index)}>
  <MkTab selected>One</MkTab>
  <MkTab>Two</MkTab>
</MkTabs>
```

They take `className` instead of `class`. As with Hono, the `browser` condition gives the wrappers that register the elements, and the other condition gives server wrappers that render only the tag and its attributes.

#### Lint (oxlint in Vite+)

`mono-kit/oxlint` is an oxlint plugin with one rule, `mono-kit/valid-usage`. In JSX it checks the `mk-*` tags and the `Mk*` wrappers imported from `mono-kit/hono` and `mono-kit/react` against the components: tag and wrapper names, attribute names and literal values, slot names and child tags inside their parent; it also checks the tags and events named in `querySelector`, `querySelectorAll`, `createElement` and `addEventListener`. Register it and turn the rule on in `lint` of `vite.config.ts`:

```ts
lint: {
  jsPlugins: [{ name: "mono-kit", specifier: "mono-kit/oxlint" }],
  rules: { "mono-kit/valid-usage": "error" },
},
```

#### OGP API (servers)

`mk-link-card` with `ogp-origin` reads `<origin>/api/ogp?url=<href>`. `mono-kit/ogp` has that API as a handler from a `Request` to a `Response` (the Fetch API), for any server that can answer with one: a Worker, or a route of Hono or another framework. It answers as the `/api/ogp` of this repository's Worker does (see [Worker and OGP API](#worker-and-ogp-api)).

```ts
import { Hono } from "hono";
import { createOgpHandler } from "mono-kit/ogp";

const ogp = createOgpHandler({ allowedOrigins: "https://example.com" });
const app = new Hono();
app.on(["GET", "OPTIONS"], "/api/ogp", (c) => ogp(c.req.raw));
```

| Option | Meaning |
| --- | --- |
| `allowedOrigins` | Origins whose browser pages may read the answers, comma-separated: exact origins (`https://example.com`), subdomain wildcards (`https://*.example.com`, not matching `example.com` itself) or `*`. Unset: no `Access-Control-Allow-Origin` (same-origin pages still work) |
| `assets` | `{ fetch(request) }` to read the pages of the request's own host from (such as the `ASSETS` binding of Workers Assets). Unset: URLs on the own host are refused |

The handler answers GET and HEAD with the values, OPTIONS with a CORS preflight (204, `Access-Control-Allow-Methods: GET,OPTIONS`), and other methods with 405 (`Allow: GET, HEAD, OPTIONS`). cheerio, which reads the HTML, is bundled in `mono-kit/ogp` and in no other entry.

Plain HTML pages keep loading `/cp/`.

### Worker and OGP API

One Cloudflare Worker serves `apps/backend/dist-site/` (`apps/backend/wrangler.jsonc`): static files, `/cp/` included, come from Workers Assets with the headers in `_headers`, and the Hono app in `apps/backend/src/` answers only `/api/*`: GET and OPTIONS of `/api/ogp` go to `createOgpHandler` of `mono-kit/ogp` with `OGP_ALLOWED_ORIGINS` and `ASSETS`, everything else to the assets.

The sample page at `/ogp` (`apps/frontend/src/ogp.html` and `src/ogp/`, separate from the catalog; written in JSX with `hono/jsx/dom` like the catalog and built by the same Vite config as a second entry, its file name setting its path; see `.claude/skills/mono-kit-page`) calls the API on the same site and shows each answer with `mk-link-card`.

`GET /api/ogp?url=<URL>` fetches the page and returns its OGP / Twitter Card values as JSON, in the shape `mk-link-card` takes: `{ title, description, image, url, cardType, error }` (`image` and `url` are absolute http(s) URLs or empty). The components never fetch; the catalog's Link card shows how to build an `mk-link-card` from this response.

| Case | Response |
| --- | --- |
| Success | 200, `Cache-Control: public, max-age=3600` |
| No `url` | 400 `{ error }` |
| URL not allowed (see below) | 400 `{ status: "error", message: "url not allowed" }` |
| The page fails, is not HTML or has no title | 502 `{ status: "error", message }` |

Errors are sent with `Cache-Control: no-store`. Workers Caching (`cache.enabled` in `wrangler.jsonc`) keeps successful answers at the edge for that hour, one variant per `Origin`, and starts empty after each deploy; with it on, Cloudflare bills requests to the static files at the Workers request rate too. Because the Worker fetches for whoever calls it, every target, and every redirect (followed by hand, at most 5), must be http or https, without user name or password, and must not be `localhost`, a name without a dot, the Worker's own host, or a loopback, private, link-local, CGNAT, multicast, documentation or reserved address (IPv4 and IPv6, IPv4-mapped included). The fetch stops after 8 seconds and reads at most 1 MB.

Browsers on other origins can read the response only when their origin is listed in the `OGP_ALLOWED_ORIGINS` variable of the Worker, comma-separated: exact origins (`https://example.com`), subdomain wildcards (`https://*.example.com`, not matching `example.com` itself) or `*`. Unset, only same-origin pages can read it. Set it on the Worker in the Cloudflare dashboard; `keep_vars` in `wrangler.jsonc` keeps it across deploys. CORS only limits browsers: anyone can still call the API from a server, within the limits above.

Deploys run on Cloudflare Workers Builds (Git integration) with `apps/backend` as the root directory, `pnpm build` as the build command and `npx wrangler deploy` as the deploy command; the account comes from Cloudflare, not from the repository. Locally, `vp run build` and then `vp run dev:backend` (wrangler dev) serve the same site, and `vp run test` tests the OGP API with a stubbed `fetch`. `kit.yml` runs that test and `wrangler deploy --dry-run` on every pull request.

## Opening a component by URL

The catalog takes query parameters, which override the values kept in `localStorage`:

| Parameter | Value |
| --- | --- |
| `component` | Component id (`button`, `meter`, `switch`, ...) |
| Control name | Value of that control (`variant=primary`, `size=sm`, `value=58`). Controls left out use their defaults. |
| `theme` | `auto` / `light` / `dark` |
| `accent` | One of the 7 presets (`cyan`, `teal`, ...) |
| `isolate` | `1` shows only the preview, without the bar, lists, controls, markup and tokens |

Example: `?component=button&variant=danger&theme=dark&accent=cyan&isolate=1` after the catalog URL

## Visual snapshot tests

`apps/frontend/tests/visual/` holds Playwright screenshot tests of the built catalog: the test builds the catalog and opens `apps/frontend/dist/` through `vite preview` (port 4173). The cases are listed in `tests/visual/cases.ts`; each case is taken in light and dark with the `cyan` accent, and the baselines are in `tests/visual/__screenshots__/` (both under `apps/frontend/`). The test answers the Google Fonts requests with the pinned `@fontsource/noto-sans-jp` and `@fontsource/m-plus-1-code` packages (`tests/visual/fonts.ts`), so the screenshots do not depend on the fonts of the OS.

The same folder also has `choice-state.spec.ts`, which checks that `mk-checkbox`, `mk-radio` and `mk-switch` follow `checked` set from script without an event. `button-state.spec.ts` checks the icon-only name and that a loading `mk-button` lets no click through. `dialog.spec.ts`, `popover.spec.ts` and `dropdown.spec.ts` check how `mk-dialog`, `mk-popover` and `mk-dropdown` open and close (Esc, the close button or trigger, a click outside, focus return) and, for the menu, the keyboard. `list.spec.ts` checks the keyboard and selection of `mk-list`, and that the catalog's menu button opens and closes its side panel (left, below the header, not modal) and that a pick closes it. `kit-examples.spec.ts` renders each example of the distribution with the built `packages/mono-kit/dist/` files and checks that it uses only existing tags, attributes, values and slots and logs no errors (no screenshots; the test server also builds the distribution). Cases marked `shot: 'page'` (overlays) capture the whole viewport instead of the preview area.

- CI: `.github/workflows/visual.yml` runs the test on every pull request inside the official Playwright Docker image (`mcr.microsoft.com/playwright`, same version as `@playwright/test`). On failure the diff report is uploaded as the `playwright-report` artifact. CI only compares: a case without a baseline, or one that differs from its baseline, fails the run. CI never takes or commits baselines.
- Run locally: `pnpm test:visual`. Run it inside the same image, because fonts and rendering differ between machines (the image has neither vp nor pnpm, so the command installs the version from `packageManager`):

```
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.1-noble sh -c "npm i -g pnpm@12.30.1 && pnpm install --frozen-lockfile && pnpm test:visual"
```

- Baselines are taken locally inside the image above by whoever adds or changes a case, and committed in the same pull request:
  - a new case: run `pnpm test:visual --update-snapshots=missing` (add `-g <case name>` to take only that case) and commit the new files
  - an intended change to existing cases: run `pnpm test:visual --update-snapshots` and commit the changed files

When you upgrade `@playwright/test`, change the image tag in the workflow and in the command above to the same version. When you upgrade pnpm, change `packageManager` and the version in the command above.

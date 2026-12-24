---
name: mono-kit-page
description: How a page of this repository's site is written and built (hono/jsx/dom rendered in the browser, served as a static asset). Use whenever adding or changing a page such as the catalog or the OGP API sample page.
---

# mono-kit page rules

## Stack
- A page is a static HTML entry plus a TSX module that renders the page in the browser with `hono/jsx/dom` (`render(<Frame />, document.body)`). The HTML holds only the head and the module script.
- References: the catalog (`apps/catalog/src/index.html` + `apps/catalog/src/app/main.tsx`) and the OGP API sample page (`apps/worker/pages/ogp.html` + `apps/worker/pages/ogp.tsx`).
- Keep pages in JSX. Do not switch a page to plain HTML with inline scripts, server-side rendering in the Worker, or another framework without the user's OK.

## TypeScript
- The folder of the page has a `tsconfig.json` that extends `tsconfig.base.json` with `"jsx": "react-jsx"`, `"jsxImportSource": "hono/jsx/dom"` and `"types": ["vite/client"]` (for CSS imports). Its package's `typecheck` script covers it.
- `mk-*` elements are written as JSX tags directly; attributes are set from props.

## Components and styles
- Import the components and tokens from the workspace package, as the catalog does: `import 'mono-kit'` and `import 'mono-kit/tokens.css'`. Vite bundles them into the page.
- Page layout CSS lives in a `.css` file next to the TSX module and only places components (grid, gaps, widths). It uses tokens only, follows the component rules for literals (`mono-kit-component` skill), and is covered by `pnpm lint:css`.
- The page sets `lang` and `data-accent` on `html` and gives `body` the `--bg` / `--fg` / `--font` tokens.

## Behavior
- Render the frame once. Wire component events (`mk-change`, `mk-close`, ...) with `addEventListener`, as the catalog does. Re-render a region with `render(...)` on its container when its data changes.
- Text from outside (API results, user input) goes in as JSX text and attributes only, never as HTML strings.
- Samples and wording stay generic (example.com, well-known public sites); no references to the user's own sites.

## Build and serving
- The catalog is built by its own Vite config (`apps/catalog`). Other pages live in `apps/worker/pages/` and are built by `apps/worker/scripts/build-site.mjs` with Vite's `build()` API into a temporary folder, then copied into `dist-site/` (assets under `assets/<page>/`).
- A page's public path is set in one place: the constant in `build-site.mjs` (for the OGP sample page, `OGP_SAMPLE_PATH`). Workers Assets serves `<name>.html` at `/<name>`.
- Pages are static assets. The Worker (`apps/worker/src/`) answers only `/api/*` (`assets.run_worker_first` in `wrangler.jsonc`); do not add a Worker route to render a page.
- A page calls the Worker's API on the same site with a relative path (e.g. `/api/ogp`).

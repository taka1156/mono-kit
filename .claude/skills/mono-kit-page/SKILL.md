---
name: mono-kit-page
description: How a page of this repository's site is written and built (hono/jsx/dom rendered in the browser, served as a static asset). Use whenever adding or changing a page such as the catalog or the OGP API sample page.
---

# mono-kit page rules

## Where pages live
- `apps/frontend` holds every page of the site and builds them with Vite. `apps/backend` holds the Worker (`/api/*`) and assembles the built pages and the distribution into `dist-site/` for Workers Assets (`scripts/build-site.mjs`).
- References: the top page (`apps/frontend/src/index.html` + `src/top/top.tsx`), the catalog (`apps/frontend/src/catalog.html` + `src/app/main.tsx`) and the OGP API sample page (`apps/frontend/src/ogp.html` + `src/ogp/ogp.tsx`).

## Stack
- A page is a static HTML entry plus a TSX module that renders the page in the browser with `hono/jsx/dom` (`render(<Frame />, document.body)`). The HTML holds only the head and the module script.
- Keep pages in JSX. Do not switch a page to plain HTML with inline scripts, server-side rendering in the Worker, or another framework without the user's OK.

## TypeScript
- `apps/frontend/tsconfig.json` sets `"jsx": "react-jsx"`, `"jsxImportSource": "hono/jsx/dom"` and `"types": ["vite/client"]` (for CSS imports), and covers everything under `src/`.
- `mk-*` elements are written as JSX tags directly; attributes are set from props.

## Components and styles
- Import the components and tokens from the workspace package: `import 'mono-kit'` and `import 'mono-kit/tokens.css'`. Vite bundles them into the page.
- Page layout CSS lives in a `.css` file next to the TSX module and only places components (grid, gaps, widths). It uses tokens only, follows the component rules for literals (`mono-kit-component` skill), and is covered by `pnpm lint:css` (add the folder's glob there).
- The page sets `lang` and `data-accent` on `html` and gives `body` the `--bg` / `--fg` / `--font` tokens.
- Every page shows the site's header and side panel: render `<Bar />` and `<Nav />` from `apps/frontend/src/app/shell.tsx` before the page's own content and call `setupShell(loadState())` after the render (the catalog passes `onPick` to show the picked item itself). The display mode and the accent are shared by all pages through localStorage.

## Behavior
- Render the frame once. Wire component events (`mk-change`, `mk-close`, ...) with `addEventListener`, as the catalog does. Re-render a region with `render(...)` on its container when its data changes.
- Text from outside (API results, user input) goes in as JSX text and attributes only, never as HTML strings.
- Do not build a page or its content around the user's own sites. Having them among sample URLs (such as the OGP sample page's list) is fine.

## Build and serving
- Each page is an entry in `build.rollupOptions.input` of `apps/frontend/vite.config.ts`; `pnpm build` (in `apps/frontend`) writes all of them to `apps/frontend/dist/`.
- The HTML file name sets the public path: Workers Assets serves `<name>.html` at `/<name>` (`src/catalog.html` → `/catalog`, `src/ogp.html` → `/ogp`), and `index.html` at `/`.
- Pages are static assets. The Worker (`apps/backend/src/`) answers only `/api/*` (`assets.run_worker_first` in `apps/backend/wrangler.jsonc`); do not add a Worker route to render a page.
- A page calls the Worker's API on the same site with a relative path (e.g. `/api/ogp`).

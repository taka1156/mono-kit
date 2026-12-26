// Renders the catalog's OGP image (1200x630) to src/public/og.png (run it in apps/frontend).
// Run it in the official Playwright Docker image (same as the visual tests) so fonts match; from the
// repository root, after pnpm install:
//   docker run --rm -v "$PWD":/w -w /w/apps/frontend mcr.microsoft.com/playwright:v1.66.1-noble node scripts/og-image.mjs
import { chromium } from "@playwright/test";

const html = `<!DOCTYPE html><html><head><style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0a0e14;color:#cdd9e5;font-family:'Liberation Sans',sans-serif}
.frame{position:absolute;inset:40px;border:1px solid #1e2d3d;border-radius:20px;padding:72px 80px;
 display:flex;flex-direction:column;justify-content:space-between}
.tag{font:700 22px 'Liberation Mono',monospace;letter-spacing:.2em;color:#7d8b9d}
h1{font:700 128px/1 'Liberation Mono',monospace;letter-spacing:-.02em}
h1 span{display:inline-block;width:.5em;height:.12em;margin-left:.08em;background:#00d4ff;vertical-align:baseline}
p{margin-top:28px;font-size:34px;color:#7d8b9d}
.row{display:flex;gap:20px;align-items:center}
.btn{padding:14px 30px;border-radius:10px;font:700 24px 'Liberation Mono',monospace}
.primary{background:#00d4ff;color:#0a0e14}
.ghost{border:1px solid #1e2d3d;background:#111823;color:#cdd9e5}
.chip{padding:8px 20px;border-radius:999px;background:#18222f;color:#7d8b9d;font:700 20px 'Liberation Mono',monospace}
.sw{width:72px;height:40px;border-radius:999px;background:#00d4ff;position:relative}
.sw::after{content:'';position:absolute;top:5px;right:5px;width:30px;height:30px;border-radius:50%;background:#0a0e14}
</style></head><body><div class="frame">
<div class="tag">UI COMPONENTS</div>
<div><h1>mono-kit<span></span></h1><p>Monochrome + one accent.</p></div>
<div class="row"><div class="btn primary">Button</div><div class="btn ghost">Button</div><div class="chip">tag</div><div class="sw"></div></div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
await page.setContent(html);
await page.screenshot({ path: "src/public/og.png" });
await browser.close();

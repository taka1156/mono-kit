// Writes the catalog's icons to src/public/ (run it in apps/frontend: node scripts/icons.mjs):
//   favicon.svg           the tab icon (64-unit grid, rounded tile)
//   favicon.ico           32x32 fallback for browsers without SVG icons (and /favicon.ico requests)
//   apple-touch-icon.png  180x180, square and opaque (iOS rounds the corners itself)
// The mark is the OGP image's wordmark in short: a lowercase m and the accent bar after it, on the
// dark background (colors from tokens.css, cyan accent). The shapes are plain rectangles and half
// rings, so the PNGs are drawn here without a browser or any dependency.
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const bg = "#0a0e14";
const fg = "#cdd9e5";
const accent = "#00d4ff";

// The m: three stems 6 wide with the x-height at y=20 and the baseline at y=44, and two arches
// (radius 7 on the stroke's center line). The bar sits on the baseline, like the OGP wordmark's.
const stroke = 6;
const r = 7;
const stems = [12, 26, 40];
const xHeight = 20;
const join = 30; // where the arches meet the stems
const base = 44;
const bar = { x: 47, y: 38, w: 8, h: 6 };

const svg = (
  radius,
) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="${radius}" fill="${bg}"/>
<path d="M${stems[0]} ${base}V${xHeight}M${stems[0]} ${join}a${r} ${r} 0 0 1 ${r * 2} 0v${base - join}M${stems[1]} ${join}a${r} ${r} 0 0 1 ${r * 2} 0v${base - join}" fill="none" stroke="${fg}" stroke-width="${stroke}"/>
<rect x="${bar.x}" y="${bar.y}" width="${bar.w}" height="${bar.h}" fill="${accent}"/>
</svg>
`;

// Point tests on the same 64-unit grid as the SVG.
const h = stroke / 2;
const inRect = (x, y, x0, y0, x1, y1) => x >= x0 && x < x1 && y >= y0 && y < y1;
const inGlyph = (x, y) =>
  inRect(x, y, stems[0] - h, xHeight, stems[0] + h, base) ||
  stems.slice(1).some((s) => inRect(x, y, s - h, join, s + h, base)) ||
  [stems[0] + r, stems[1] + r].some((cx) => {
    const d = Math.hypot(x - cx, y - join);
    return y <= join && d >= r - h && d <= r + h;
  });
const inBar = (x, y) =>
  inRect(x, y, bar.x, bar.y, bar.x + bar.w, bar.y + bar.h);
const inTile = (x, y, radius) => {
  const cx = Math.min(Math.max(x, radius), 64 - radius);
  const cy = Math.min(Math.max(y, radius), 64 - radius);
  return Math.hypot(x - cx, y - cy) <= radius;
};

const rgb = (hex) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

// Renders size x size RGBA pixels with 8x8 supersampling. scale shrinks the mark around the center.
function render(size, { radius, scale = 1 }) {
  const ss = 8;
  const px = Buffer.alloc(size * size * 4);
  const [b, f, a] = [bg, fg, accent].map(rgb);
  for (let py = 0; py < size; py++) {
    for (let pxi = 0; pxi < size; pxi++) {
      let tile = 0;
      let sum = [0, 0, 0];
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const x = ((pxi + (sx + 0.5) / ss) / size) * 64;
          const y = ((py + (sy + 0.5) / ss) / size) * 64;
          if (!inTile(x, y, radius)) {
            continue;
          }
          tile++;
          const gx = 32 + (x - 32) / scale;
          const gy = 32 + (y - 32) / scale;
          const c = inBar(gx, gy) ? a : inGlyph(gx, gy) ? f : b;
          sum = sum.map((v, i) => v + c[i]);
        }
      }
      const o = (py * size + pxi) * 4;
      if (tile) {
        sum.forEach((v, i) => (px[o + i] = Math.round(v / tile)));
      }
      px[o + 3] = Math.round((tile / (ss * ss)) * 255);
    }
  }
  return png(size, px);
}

function png(size, rgba) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    rgba.copy(rows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// An ICO file holding one PNG image.
function ico(size, image) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(1, 4); // one image
  head.set([size, size, 0, 0], 6);
  head.writeUInt16LE(1, 10); // planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(image.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, image]);
}

writeFileSync("src/public/favicon.svg", svg(14));
writeFileSync("src/public/favicon.ico", ico(32, render(32, { radius: 14 })));
writeFileSync(
  "src/public/apple-touch-icon.png",
  render(180, { radius: 0, scale: 0.8 }),
);
console.log("icons: src/public/favicon.svg, favicon.ico, apple-touch-icon.png");

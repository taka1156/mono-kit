// The splash's picture: the OGP image (scripts/og-image.mjs) redrawn as an inline SVG on the same
// 1200x630 grid. Its colors are the tokens (top.css), so it follows the display mode and the accent.
// A pointer clicks the parts one after another (CSS animations in top.css): the two Buttons and the
// tag sink a little when clicked, and the switch turns off. top.tsx then closes the splash, which
// fades out (mk-splash's exit). Under prefers-reduced-motion nothing moves.
export const SPLASH_MS = 2900; // how long the picture plays before the splash closes

export const SplashArt = () => (
  <svg
    class="art"
    viewBox="0 0 1200 630"
    role="img"
    aria-label="mono-kit: Monochrome + one accent"
  >
    <rect class="frame" x="40.5" y="40.5" width="1119" height="549" rx="20" />
    <text class="tag" x="120" y="132" font-size="22" letter-spacing="4.4">
      UI COMPONENTS
    </text>
    <text
      class="word"
      x="120"
      y="300"
      font-size="128"
      textLength="614"
      lengthAdjust="spacingAndGlyphs"
    >
      mono-kit
    </text>
    <rect class="accent" x="745" y="285" width="64" height="15" />
    <text class="lead" x="120" y="388" font-size="34">
      Monochrome + one accent.
    </text>
    <g class="press p1">
      <rect class="accent" x="121" y="461" width="146" height="55" rx="10" />
      <text
        class="on-accent"
        x="194"
        y="496"
        font-size="24"
        text-anchor="middle"
      >
        Button
      </text>
    </g>
    <g class="press p2">
      <rect class="ghost" x="288.5" y="461.5" width="147" height="54" rx="10" />
      <text class="label" x="362" y="496" font-size="24" text-anchor="middle">
        Button
      </text>
    </g>
    <g class="press p3">
      <rect class="chip" x="456" y="469" width="76" height="39" rx="19.5" />
      <text class="muted" x="494" y="495" font-size="20" text-anchor="middle">
        tag
      </text>
    </g>
    <rect class="accent track" x="552" y="469" width="72" height="40" rx="20" />
    <circle class="knob" cx="604" cy="489" r="15" />
    <g class="pointer">
      <path d="M0 0v34l9-8 6 14 6-3-6-13h12z" />
    </g>
  </svg>
);

// The top page: what mono-kit is (the README's words), its principles and the ways into the site.
// On the first visit (kept in localStorage) a splash shows the OGP image as an SVG, plays it and
// fades out; ?debug=true shows it on every visit. An old catalog URL (/?component=…) is sent on to
// /catalog with its query. The header and the side panel are the catalog's (app/shell.tsx).
import { render } from "hono/jsx/dom";
import "mono-kit/tokens.css";
import { MkButton, MkCard, MkHeading, MkSplash, MkText } from "mono-kit/hono";
import { Bar, Nav, loadState, saveState, setupShell } from "../app/shell.tsx";
import { SPLASH_MS, SplashArt } from "./splash.tsx";
import "./top.css";

const q = new URLSearchParams(location.search);
if (q.has("component")) {
  location.replace(`./catalog${location.search}${location.hash}`);
}

const SEEN = "mono-kit:splash";
let seen = false;
try {
  seen = localStorage.getItem(SEEN) === "1";
} catch {
  // Storage is unavailable: show the splash.
}
const splash = q.get("debug") === "true" || !seen;

const PRINCIPLES: Array<[title: string, text: string]> = [
  [
    "モノクロ＋アクセント 1 色",
    "土台はモノクロで、アクセントは 1 色だけ。色で強調する部品はすべて同じ --accent を使います。",
  ],
  [
    "ダーク・ライト",
    "ダーク・ライトの両方に対応します（color-scheme と light-dark()）。",
  ],
  [
    "CSS 変数だけを参照",
    "部品は CSS 変数だけを参照し、自分では色を固定しません。",
  ],
  [
    "値を固定するのは使う側",
    "値を固定するのは使う側の自由です（:root に --accent を置く、data-accent のプリセットを 1 つ選ぶなど）。",
  ],
];
// The pages of the site (under 機能を確認): each card is a link as a whole, with an arrow at the top right. id is set
// on the link whose click needs the page's script (the token list is a view of the catalog).
const ENTRIES: Array<[title: string, text: string, href: string, id?: string]> =
  [
    [
      "トークン一覧",
      "部品が参照する tokens.css の変数と、その値と見本。",
      "./catalog",
      "to-tokens",
    ],
    [
      "カタログ",
      "部品を選び、種類や状態を切り替えて見た目を確かめられます。",
      "./catalog",
    ],
    [
      "OGP 取得 API のサンプル",
      "/api/ogp で取った OGP の値を mk-link-card で表示します。",
      "./ogp",
    ],
  ];
const Arrow = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17 17 7M9 7h8v8" />
  </svg>
);

const Frame = () => (
  <>
    {splash && (
      <MkSplash id="splash" open>
        <SplashArt />
      </MkSplash>
    )}
    <Bar />
    <Nav />
    <main>
      <section class="hero">
        <h2 class="mark">
          mono-kit<span aria-hidden="true"></span>
        </h2>
        <p class="tagline">Monochrome + one accent.</p>
        <MkText>
          汎用の UI 部品のセットです。「モノクロ＋アクセント 1
          色」を土台にしています。部品は Lit の Web Components です（タグは
          mk-*）。
        </MkText>
        <div class="actions">
          <MkButton id="to-catalog" variant="primary">
            カタログを見る
          </MkButton>
        </div>
      </section>
      <section>
        <MkHeading variant="bar">
          <h2>方針</h2>
        </MkHeading>
        <div class="grid">
          {PRINCIPLES.map(([title, text]) => (
            <MkCard key={title}>
              <h3 slot="title">{title}</h3>
              {text}
            </MkCard>
          ))}
        </div>
      </section>
      <section>
        <MkHeading variant="bar">
          <h2>機能を確認</h2>
        </MkHeading>
        <div class="grid fit">
          {ENTRIES.map(([title, text, href, id]) => (
            <a key={id} class="entry" id={id} href={href}>
              <MkCard>
                <h3 slot="title">
                  <span>{title}</span>
                  <Arrow />
                </h3>
                {text}
              </MkCard>
            </a>
          ))}
        </div>
      </section>
    </main>
  </>
);
render(<Frame />, document.body);

const st = loadState();
setupShell(st);
document
  .getElementById("to-catalog")
  ?.addEventListener("click", () => (location.href = "./catalog"));
// The token list is the catalog's tokens view: store it, then the link opens the catalog.
document.getElementById("to-tokens")?.addEventListener("click", () => {
  st.view = "tokens";
  saveState(st);
});

if (splash) {
  try {
    localStorage.setItem(SEEN, "1");
  } catch {
    // Storage is unavailable: the splash shows again next time.
  }
  const el = document.querySelector<HTMLElement & { close(): void }>("#splash");
  if (el) {
    setTimeout(() => el.close(), SPLASH_MS);
    el.addEventListener("mk-close", () => el.remove());
  }
}

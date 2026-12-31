// The site's header and side panel, shared by the top page (top/top.tsx), the catalog (main.tsx) and
// the OGP API sample page (ogp/ogp.tsx): the menu button, the logo (a link to the top page), the accent swatches and, at the right end, the
// display-mode dropdown (its button shows the current mode's icon) in the header, and
// the トークン / 部品 / その他 groups in the panel. The display mode, the accent and the current view
// are kept in localStorage ('catalog'), so every page shows the same theme. On a page other than the
// catalog, picking an item in the panel stores it and opens the catalog (onPick is not given).
// At 761px and wider the panel stays open until the menu button or Esc closes it; whether it is open
// is kept in the same 'catalog' state (nav), so it stays open across pages. It starts closed.
import type { Child } from "hono/jsx";
import { render } from "hono/jsx/dom";
import {
  MkAccent,
  MkAccentPicker,
  MkAccordion,
  MkButton,
  MkDropdown,
  MkList,
  MkListItem,
  MkMenuButton,
  MkMenuItem,
  MkNav,
} from "mono-kit/hono";
import { byId, detailString } from "./dom.ts";
import { stories } from "./stories.tsx";
import type { Props } from "./stories.tsx";
import "./shell.css";

export type Theme = "" | "light" | "dark";
// Light and dark are the sun and the moon of mk-theme-toggle; auto (follow the OS) is a monitor.
const MODES: Array<[id: Theme, name: string, icon: Child]> = [
  [
    "",
    "自動",
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>,
  ],
  [
    "light",
    "ライト",
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>,
  ],
  [
    "dark",
    "ダーク",
    <path key="dark" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  ],
];
const Icon = ({ d, slot }: { d: Child; slot?: string }) => (
  <svg
    slot={slot}
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    {d}
  </svg>
);
export const ACCENTS: Array<
  [id: string, name: string, dark: string, light: string]
> = [
  ["teal", "ティール", "#4fd8d0", "#0e7470"],
  ["cyan", "シアン", "#00d4ff", "#006aa3"],
  ["sky", "スカイ", "#79c0ff", "#0969da"],
  ["indigo", "インディゴ", "#9aa8ff", "#4a4fd0"],
  ["lavender", "ラベンダー", "#b392f0", "#6f42c1"],
  ["orchid", "オーキッド", "#e08cf5", "#9b2ba8"],
  ["pink", "ピンク", "#ff79c6", "#b5307a"],
];
// view: 'tokens' shows the token list (from the トークン group) in place of a component.
// nav: whether the side panel was left open at 761px and wider.
export type State = {
  story: string;
  view?: "tokens";
  nav?: boolean;
  mode: Theme;
  accent: string;
  props: Record<string, Props>;
};
type MkEl = HTMLElement & { expanded?: boolean };

export function loadState(): State {
  const st: State = { story: "button", mode: "", accent: "cyan", props: {} };
  try {
    Object.assign(st, JSON.parse(localStorage.getItem("catalog") || "{}"));
  } catch {
    // Storage is unavailable or the saved state is broken: keep the defaults.
  }
  return st;
}
export function saveState(st: State) {
  try {
    localStorage.setItem("catalog", JSON.stringify(st));
  } catch {
    // Storage is unavailable: the state is not kept.
  }
}

export const Bar = () => (
  <div class="bar">
    <div class="start">
      <MkMenuButton id="menu" label="メニュー"></MkMenuButton>
    </div>
    <h1>
      <a href="./">MonoKit</a>
    </h1>
    <div class="tools">
      <MkAccentPicker
        class="swatches"
        id="sw"
        label="アクセント色"
      ></MkAccentPicker>
      <MkDropdown id="mode">
        <MkButton
          slot="trigger"
          variant="secondary"
          size="sm"
          id="mode-now"
        ></MkButton>
        {MODES.map(([id, name, icon]) => (
          <MkMenuItem key={id} value={id}>
            <Icon d={icon} />
            {name}
          </MkMenuItem>
        ))}
      </MkDropdown>
    </div>
  </div>
);

export const Nav = () => (
  <aside class="nav" id="nav" aria-label="メニュー" hidden>
    <MkAccordion>
      <details open>
        <summary>トークン</summary>
        <MkList id="tlist" label="トークン">
          <MkListItem value="tokens">トークン一覧</MkListItem>
        </MkList>
      </details>
      <details open>
        <summary>部品</summary>
        <MkList id="list" label="部品"></MkList>
      </details>
      <details open>
        <summary>その他</summary>
        <MkNav direction="vertical" variant="plain">
          <a href="./ogp">OGP 取得 API のサンプル</a>
        </MkNav>
      </details>
    </MkAccordion>
  </aside>
);

type Options = {
  /** Called after the theme or the accent is applied. */
  onTheme?: () => void;
  /** Called with the picked item ('tokens' or a story id); without it the catalog is opened. */
  onPick?: (item: { view: "tokens" } | { story: string }) => void;
};

/** Wires the header and the side panel rendered by Bar and Nav. Returns the functions the page needs. */
export function setupShell(st: State, { onTheme, onPick }: Options = {}) {
  const root = document.documentElement;
  const $ = byId;
  // A preset kept from an older version of the catalog may be gone: fall back to the default.
  if (!ACCENTS.some((a) => a[0] === st.accent)) {
    st.accent = "cyan";
  }
  // サイドパネルはヘッダー（.bar）の下に出す（shell.css の .nav）。その高さを --bar-h に入れておく
  {
    const bar = document.querySelector<HTMLElement>("body > .bar");
    if (bar) {
      new ResizeObserver(() =>
        root.style.setProperty("--bar-h", `${bar.offsetHeight}px`),
      ).observe(bar);
    }
  }

  function applyTheme() {
    if (st.mode) {
      root.dataset.theme = st.mode;
    } else {
      delete root.dataset.theme;
    }
    root.dataset.accent = st.accent;
    // The mode button shows the current mode's icon only; its accessible name says the mode.
    const mode = MODES.find((m) => m[0] === st.mode) ?? MODES[0];
    render(<Icon slot="icon" d={mode[2]} />, $("mode-now"));
    $("mode-now").setAttribute("label", `表示モード：${mode[1]}`);
    $("sw")
      .querySelectorAll("mk-accent")
      .forEach((a) =>
        a.toggleAttribute("selected", a.getAttribute("value") === st.accent),
      );
    onTheme?.();
  }
  function setAccent(id: string) {
    st.accent = id;
    saveState(st);
    applyTheme();
  }

  render(
    <>
      {ACCENTS.map(([id, name]) => (
        <MkAccent key={id} value={id}>
          {name}
        </MkAccent>
      ))}
    </>,
    $("sw"),
  );
  $("sw").addEventListener("mk-change", (e) => {
    const accent = detailString(e, "value");
    if (typeof accent === "string") {
      setAccent(accent);
    }
  });
  // 狭い幅では色見本を小さくして、ロゴ・アクセント 7 色・表示モードを 1 行に収める
  const narrow = matchMedia("(max-width:760px)");
  const fitSwatches = () => {
    if (narrow.matches) {
      $("sw").setAttribute("size", "sm");
    } else {
      $("sw").removeAttribute("size");
    }
  };
  fitSwatches();
  narrow.addEventListener("change", fitSwatches);
  render(
    <>
      {stories.map((s) => (
        <MkListItem key={s.id} value={s.id}>
          {s.name}
        </MkListItem>
      ))}
    </>,
    $("list"),
  );

  // メニュー：左上の Menu button で左のサイドパネル（トークン・部品・その他）を開け閉めする。モーダルではないので、
  // 開いている間もヘッダーとページは操作できる。パネルの中かメニューボタンで Esc を押すと閉じる。
  // 761px 以上（ページをパネル分右へ押す幅）では、項目を選んでも閉じず、開け閉めを st.nav に残してページを移っても開いたままにする。
  // それより狭い幅では、項目を List で選ぶと閉じ、ページを移ると閉じた状態に戻る
  const wide = matchMedia("(min-width:761px)");
  const setNav = (open: boolean, focus = open) => {
    $("nav").hidden = !open;
    root.toggleAttribute("data-nav-open", open);
    $<MkEl>("menu").expanded = open;
    if (focus) {
      requestAnimationFrame(() =>
        $("nav").querySelector<HTMLElement>("mk-list-item[selected]")?.focus(),
      );
    }
  };
  // メニューボタンと Esc で開け閉めしたときだけ残す（広い幅のときだけ）
  const toggleNav = (open: boolean) => {
    setNav(open);
    if (!wide.matches) {
      return;
    }
    st.nav = open;
    saveState(st);
  };
  // 読み込んだとき、広い幅で開いたままにしていたら開いておく（フォーカスは動かさない）
  if (wide.matches && st.nav) {
    setNav(true, false);
  }
  $("menu").addEventListener("click", () =>
    toggleNav(Boolean($("nav").hidden)),
  );
  // Esc は、フォーカスがパネルの中かメニューボタンにあるときだけ閉じる（ほかの部品の Esc とぶつけない）
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || $("nav").hidden) {
      return;
    }
    const path = e.composedPath();
    if (!path.includes($("nav")) && !path.includes($("menu"))) {
      return;
    }
    toggleNav(false);
    $("menu").focus();
  });
  const pick = (item: { view: "tokens" } | { story: string }) => {
    if ("view" in item) {
      st.view = item.view;
    } else {
      st.story = item.story;
      delete st.view;
    }
    saveState(st);
    if (!onPick) {
      location.href = "./catalog";
      return;
    }
    onPick(item);
    if (!wide.matches) {
      setNav(false);
    }
  };
  $("list").addEventListener("mk-change", (e) => {
    const story = detailString(e, "value");
    if (typeof story === "string") {
      pick({ story });
    }
  });
  $("tlist").addEventListener("mk-change", () => pick({ view: "tokens" }));
  $("mode").addEventListener("mk-select", (e) => {
    const mode = detailString(e, "value");
    if (mode !== "" && mode !== "light" && mode !== "dark") {
      return;
    }
    st.mode = mode;
    saveState(st);
    applyTheme();
  });
  applyTheme();
  return { applyTheme };
}

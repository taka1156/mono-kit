// The catalog page: theme and accent switching, the component list, the controls and the
// preview. catalog.html (served at /catalog) holds only the head and this script; the frame and everything in it are
// rendered here with hono/jsx/dom. Each render builds the preview anew (as innerHTML did before), so a story's
// first render is the same as opening it from the URL.
import { render } from "hono/jsx/dom";
import "mono-kit";
import "./catalog.css";
import { TokenList } from "../tokens/token-list.tsx";
import { byId, detailString, isElement, isTag } from "./dom.ts";
import { codeSnippet, samples } from "./markdown-samples.ts";
import { children as markup } from "./markup.ts";
import {
  ACCENTS,
  Bar,
  Nav,
  loadState,
  saveState,
  setupShell,
} from "./shell.tsx";
import { stories } from "./stories.tsx";
import type { Props, Story } from "./stories.tsx";

const TOKENS = [
  "--accent",
  "--on-accent",
  "--bg",
  "--surface",
  "--fg",
  "--fg-2",
  "--line",
  "--chip",
  "--ok",
  "--warn",
  "--ng",
];

const Frame = () => (
  <>
    <Bar />
    <Nav />
    <div class="shell">
      <main class="stage">
        <header>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- the script fills it in */}
          <h2 id="sname"></h2>
          <p id="sdesc"></p>
        </header>
        <div class="canvas" id="canvas"></div>
        <div class="code">
          <div class="code-head">
            <h2 class="sub">マークアップ</h2>
            <button class="copy" id="copy" type="button">
              コピー
            </button>
          </div>
          <pre id="code"></pre>
        </div>
        <div id="extra"></div>
        <div id="tokenview"></div>
        <section>
          <h2 class="sub tokens-head">今のトークン</h2>
          <div class="tokens" id="tokens"></div>
          <p class="note">
            部品はこの変数だけを参照します。色を固定したい側は{" "}
            <code>:root</code> か <code>data-accent</code>{" "}
            で値を置くだけです。ページの内容はサンプルです。
          </p>
        </section>
      </main>
      <aside class="panel" aria-label="操作">
        <h2>操作</h2>
        <div id="ctls"></div>
      </aside>
    </div>
  </>
);
render(<Frame />, document.body);

const root = document.documentElement;
const $ = byId;
type MkEl = HTMLElement & {
  selected?: boolean;
  indeterminate?: boolean;
  show(): void;
  close(): void;
  open?: boolean;
};

const st = loadState();
// URL の指定は localStorage より優先する（読み込み時は保存しない）
const q = new URLSearchParams(location.search);
{
  const s = stories.find((x) => x.id === q.get("component"));
  if (s) {
    st.story = s.id;
    delete st.view;
    const p: Props = {};
    s.c.forEach(([k, t, o]) => {
      const v = q.get(k);
      if (v === null) {
        return;
      }
      if (t !== "seg" || o.includes(v)) {
        p[k] = v;
      }
    });
    st.props = { ...st.props, [s.id]: p };
  }
}
const theme = q.get("theme");
if (theme === "auto" || theme === "light" || theme === "dark") {
  st.mode = theme === "auto" ? "" : theme;
}
const accent = q.get("accent");
if (accent !== null && ACCENTS.some((a) => a[0] === accent)) {
  st.accent = accent;
}
if (q.get("isolate") === "1") {
  root.dataset.isolate = "";
}

const save = () => saveState(st);
const isDark = () =>
  st.mode === "dark" ||
  (!st.mode && matchMedia("(prefers-color-scheme: dark)").matches);
const defaults = (s: Story): Props =>
  Object.fromEntries(s.c.map(([k, t, o]) => [k, t === "seg" ? o[0] : o]));
const story = () => stories.find((s) => s.id === st.story) || stories[0];
const props = (): Props => ({ ...defaults(story()), ...st.props[story().id] });

const Tokens = () => (
  <>
    {TOKENS.map((k) => (
      <div key={k} class="tk" style={`--c:var(${k})`}>
        <i></i>
        <span>{k}</span>
      </div>
    ))}
  </>
);

const Controls = ({ s, p }: { s: Story; p: Props }) =>
  s.c.length ? (
    <>
      {s.c.map(([k, t, o]) =>
        t === "seg" ? (
          <div key={k} class="ctl">
            <label>{k}</label>
            <div class="seg">
              {o.map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={String(p[k] === v)}
                  onClick={() => {
                    setProp(k, v);
                    renderCtls();
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div key={k} class="ctl">
            <label for={`c-${k}`}>{k}</label>
            <input
              id={`c-${k}`}
              type={t}
              value={p[k]}
              onInput={(e: Event) => {
                if (isTag(e.target, "input")) {
                  setProp(k, e.target.value);
                }
              }}
            />
          </div>
        ),
      )}
    </>
  ) : (
    <p class="note">この部品に切り替える項目はありません。</p>
  );

const Extra = ({ s, p }: { s: Story; p: Props }) => (
  <>
    {(s.extra?.(p) ?? []).map(({ title, text }) => (
      <div key={title} class="code">
        <div class="code-head">
          <h2 class="sub">{title}</h2>
        </div>
        <pre>{text}</pre>
      </div>
    ))}
  </>
);

// The Markdown story and Shiki's code block are filled in after the render, because marked and
// Shiki are loaded only when needed. The preview is aria-busy until then (the snapshot tests
// wait for that), and the markup then shows what was put in.
let pass = 0;
async function fillAsync(canvas: HTMLElement) {
  const run = ++pass;
  const prose = [...canvas.querySelectorAll<HTMLElement>("[data-markdown]")];
  const code = [...canvas.querySelectorAll<HTMLElement>("[data-highlight]")];
  if (!prose.length && !code.length) {
    return;
  }
  canvas.setAttribute("aria-busy", "true");
  const { renderMarkdown, highlightInline } = await import("./markdown.ts");
  const html = await Promise.all([
    ...prose.map((el) => renderMarkdown(samples[el.dataset.markdown ?? ""])),
    ...code.map((el) =>
      highlightInline(codeSnippet, el.dataset.highlight ?? ""),
    ),
  ]);
  if (run !== pass) {
    return;
  }
  prose.forEach((el, i) => {
    el.innerHTML = html[i];
    el.removeAttribute("data-markdown");
  });
  code.forEach((el, i) => {
    el.insertAdjacentHTML("beforeend", html[prose.length + i]);
    el.removeAttribute("data-highlight");
  });
  canvas.removeAttribute("aria-busy");
  $("code").textContent = markup(canvas).replaceAll("><", ">\n<");
}

function renderCtls() {
  render(<Controls s={story()} p={props()} />, $("ctls"));
}
function renderTokens() {
  $("sname").textContent = "トークン一覧";
  $("sdesc").textContent =
    "部品が参照する tokens.css の変数と、その値と見本。値はファイルに書かれたままで、見本は今の表示モードとアクセントで描く。";
  render(<TokenList />, $("tokenview"));
}
function renderStage() {
  const tokens = st.view === "tokens";
  root.toggleAttribute("data-view-tokens", tokens);
  $("tlist")
    .querySelectorAll<MkEl>("mk-list-item")
    .forEach((i) => (i.selected = tokens));
  if (tokens) {
    $("list")
      .querySelectorAll<MkEl>("mk-list-item")
      .forEach((i) => (i.selected = false));
    renderTokens();
    return;
  }
  render(<></>, $("tokenview"));
  const s = story(),
    p = props(),
    view = () => s.r(p, { dark: isDark(), accent: st.accent });
  $("sname").textContent = s.name;
  $("sdesc").textContent = s.desc;
  $("canvas").classList.toggle("roomy", !!s.roomy);
  render(<>{s.wrap ? s.wrap(p, view()) : view()}</>, $("canvas"));
  // indeterminate は属性がないので、作例ではスクリプトで立てる
  $("canvas")
    .querySelectorAll<HTMLInputElement>("[data-indeterminate]")
    .forEach((i) => (i.indeterminate = true));
  // The markup is taken from a copy that is never connected, so the components leave it as written.
  const copy = document.createElement("div");
  render(<>{view()}</>, copy);
  $("code").textContent = markup(copy).replaceAll("><", ">\n<");
  render(<Extra s={s} p={p} />, $("extra"));
  void fillAsync($("canvas"));
  $("list")
    .querySelectorAll<MkEl>("mk-list-item")
    .forEach((i) => (i.selected = i.getAttribute("value") === s.id));
}
function setProp(k: string, v: string) {
  const id = story().id;
  st.props[id] = { ...st.props[id], [k]: v };
  save();
  renderStage();
}

// 表示モード・アクセント・サイドパネルは shell.tsx。パネルで選んだものをステージに出す
const { applyTheme } = setupShell(st, {
  onTheme: () => render(<Tokens />, $("tokens")),
  onPick: () => {
    renderCtls();
    renderStage();
  },
});
// Theme toggle の作例は今の表示モードを映すので、モードが変わったら描き直す
$("mode").addEventListener("mk-select", () => {
  if (st.story === "toggle") {
    renderStage();
  }
});
$("canvas").addEventListener("click", (e) => {
  if (e.composedPath().some((n) => isTag(n, "a"))) {
    e.preventDefault();
  }
  const t = e.target;
  if (!isElement(t)) {
    return;
  }
  if (t.closest("#demo-open")) {
    $<MkEl>("demo-dialog").show();
  }
  if (t.closest("#demo-dialog [data-close]")) {
    $<MkEl>("demo-dialog").close();
  }
  if (t.closest("#demo-splash-open")) {
    $<MkEl>("demo-splash").open = true;
  }
  if (t.closest("#demo-splash-close")) {
    $<MkEl>("demo-splash").close();
  }
});
// Toast の閉じるボタンは mk-close を出すだけなので、カタログが取り除く
// Theme toggle は自分の theme を切り替えて mk-change を出すので、カタログはページの表示モードを合わせる
$("canvas").addEventListener("mk-change", (e) => {
  if (!isElement(e.target) || e.target.id !== "demo-toggle") {
    return;
  }
  const theme = detailString(e, "theme");
  if (theme === "light" || theme === "dark") {
    st.mode = theme;
  }
  save();
  applyTheme();
  renderStage();
});
// Accent picker は選んだプリセットを mk-change で知らせるだけなので、カタログはページのアクセントを合わせる
$("canvas").addEventListener("mk-change", (e) => {
  if (!isElement(e.target) || e.target.id !== "demo-accent") {
    return;
  }
  const accent = detailString(e, "value");
  if (accent && ACCENTS.some((a) => a[0] === accent)) {
    st.accent = accent;
  }
  save();
  applyTheme();
  renderStage();
});
$("canvas").addEventListener("mk-close", (e) => {
  if (isElement(e.target) && e.target.localName === "mk-toast") {
    e.target.remove();
  }
});
const copyCode = async () => {
  try {
    await navigator.clipboard.writeText($("code").textContent ?? "");
    $("copy").textContent = "コピーしました";
  } catch {
    $("copy").textContent = "コピーできませんでした";
  }
  setTimeout(() => ($("copy").textContent = "コピー"), 1500);
};
$("copy").addEventListener("click", () => {
  void copyCode();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (st.story === "toggle") {
    renderStage();
  }
});
renderCtls();
renderStage();

// The catalog page: theme and accent switching, the component list, the controls and the
// preview. index.html holds only the head and this script; the frame and everything in it are
// rendered here with hono/jsx/dom. Each render builds the preview anew (as innerHTML did before), so a story's
// first render is the same as opening it from the URL.
import { render } from 'hono/jsx/dom';
import 'mono-kit';
import './catalog.css';
import { codeSnippet, samples } from './markdown-samples.ts';
import { children as markup } from './markup.ts';
import { stories, type Props, type Story } from './stories.tsx';

type Theme = '' | 'light' | 'dark';
const ACCENTS: [id: string, name: string, dark: string, light: string][] = [
  ['teal', 'ティール', '#4fd8d0', '#0e7470'], ['cyan', 'シアン', '#00d4ff', '#006aa3'], ['sky', 'スカイ', '#79c0ff', '#0969da'], ['indigo', 'インディゴ', '#9aa8ff', '#4a4fd0'],
  ['lavender', 'ラベンダー', '#b392f0', '#6f42c1'], ['orchid', 'オーキッド', '#e08cf5', '#9b2ba8'], ['pink', 'ピンク', '#ff79c6', '#b5307a'],
];
const TOKENS = ['--accent', '--on-accent', '--bg', '--surface', '--fg', '--fg-2', '--line', '--chip', '--ok', '--warn', '--ng'];

const Frame = () => (
  <>
    <div class="bar">
      <div class="start"><mk-menu-button id="menu" label="メニュー"></mk-menu-button></div>
      <h1>MonoKit</h1>
      <div class="tools">
        <mk-tabs label="表示モード" id="mode"><mk-tab data-m="">自動</mk-tab><mk-tab data-m="light">ライト</mk-tab><mk-tab data-m="dark">ダーク</mk-tab></mk-tabs>
        <div class="swatches" id="sw" aria-label="アクセント色"></div>
      </div>
    </div>
    <aside class="nav" id="nav" aria-label="メニュー" hidden>
      <mk-accordion>
        <details open><summary>部品</summary><mk-list id="list" label="部品"></mk-list></details>
      </mk-accordion>
      <h2 class="sub nav-h">その他</h2>
      <mk-nav direction="vertical" variant="plain"><a href="./ogp">OGP 取得 API のサンプル</a></mk-nav>
    </aside>
    <div class="shell">
      <main class="stage">
        <header><h2 id="sname"></h2><p id="sdesc"></p></header>
        <div class="canvas" id="canvas"></div>
        <div class="code">
          <div class="code-head"><h2 class="sub">マークアップ</h2><button class="copy" id="copy" type="button">コピー</button></div>
          <pre id="code"></pre>
        </div>
        <div id="extra"></div>
        <section>
          <h2 class="sub tokens-head">今のトークン</h2>
          <div class="tokens" id="tokens"></div>
          <p class="note">部品はこの変数だけを参照します。色を固定したい側は <code>:root</code> か <code>data-accent</code> で値を置くだけです。ページの内容はサンプルです。</p>
        </section>
      </main>
      <aside class="panel" aria-label="操作"><h2>操作</h2><div id="ctls"></div></aside>
    </div>
  </>
);
render(<Frame />, document.body);
// サイドパネルはヘッダー（.bar）の下に出す（catalog.css の .nav）。その高さを --bar-h に入れておく
{
  const bar = document.querySelector<HTMLElement>('body > .bar')!;
  new ResizeObserver(() => document.documentElement.style.setProperty('--bar-h', `${bar.offsetHeight}px`)).observe(bar);
}

const root = document.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
type MkEl = HTMLElement & { selected?: boolean; expanded?: boolean; indeterminate?: boolean; show(): void; close(): void; open?: boolean };

let st: { story: string; mode: Theme; accent: string; props: Record<string, Props> } = { story: 'button', mode: '', accent: 'cyan', props: {} };
try {
  Object.assign(st, JSON.parse(localStorage.getItem('catalog') || '{}'));
} catch {}
// URL の指定は localStorage より優先する（読み込み時は保存しない）
const q = new URLSearchParams(location.search);
{
  const s = stories.find((x) => x.id === q.get('component'));
  if (s) {
    st.story = s.id;
    const p: Props = {};
    s.c.forEach(([k, t, o]) => {
      if (!q.has(k)) return;
      const v = q.get(k)!;
      if (t !== 'seg' || o.includes(v)) p[k] = v;
    });
    st.props = { ...st.props, [s.id]: p };
  }
}
if (['auto', 'light', 'dark'].includes(q.get('theme') ?? '')) st.mode = q.get('theme') === 'auto' ? '' : (q.get('theme') as Theme);
if (ACCENTS.some((a) => a[0] === q.get('accent'))) st.accent = q.get('accent')!;
// A preset kept from an older version of the catalog may be gone: fall back to the default.
if (!ACCENTS.some((a) => a[0] === st.accent)) st.accent = 'cyan';
if (q.get('isolate') === '1') root.dataset.isolate = '';

const save = () => {
  try {
    localStorage.setItem('catalog', JSON.stringify(st));
  } catch {}
};
const isDark = () => st.mode === 'dark' || (!st.mode && matchMedia('(prefers-color-scheme: dark)').matches);
const defaults = (s: Story): Props => Object.fromEntries(s.c.map(([k, t, o]) => [k, t === 'seg' ? o[0] : o]));
const story = () => stories.find((s) => s.id === st.story) || stories[0];
const props = (): Props => ({ ...defaults(story()), ...st.props[story().id] });

const Swatches = () => (
  <>
    {ACCENTS.map(([id, name, dark, light]) => (
      <button class="sw" type="button" data-a={id} style={`--d:${dark};--l:${light}`} title={name} aria-label={name} onClick={() => setAccent(id)}></button>
    ))}
  </>
);

const Tokens = () => (
  <>
    {TOKENS.map((k) => (
      <div class="tk" style={`--c:var(${k})`}><i></i><span>{k}</span></div>
    ))}
  </>
);

const Controls = ({ s, p }: { s: Story; p: Props }) =>
  s.c.length ? (
    <>
      {s.c.map(([k, t, o]) =>
        t === 'seg' ? (
          <div class="ctl">
            <label>{k}</label>
            <div class="seg">
              {o.map((v) => <button type="button" aria-pressed={String(p[k] === v)} onClick={() => { setProp(k, v); renderCtls(); }}>{v}</button>)}
            </div>
          </div>
        ) : (
          <div class="ctl">
            <label for={`c-${k}`}>{k}</label>
            <input id={`c-${k}`} type={t} value={p[k]} onInput={(e: Event) => setProp(k, (e.target as HTMLInputElement).value)} />
          </div>
        ),
      )}
    </>
  ) : <p class="note">この部品に切り替える項目はありません。</p>;

const Extra = ({ s, p }: { s: Story; p: Props }) => (
  <>
    {(s.extra?.(p) ?? []).map(({ title, text }) => (
      <div class="code">
        <div class="code-head"><h2 class="sub">{title}</h2></div>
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
  const prose = [...canvas.querySelectorAll<HTMLElement>('[data-markdown]')];
  const code = [...canvas.querySelectorAll<HTMLElement>('[data-highlight]')];
  if (!prose.length && !code.length) return;
  canvas.setAttribute('aria-busy', 'true');
  const { renderMarkdown, highlightInline } = await import('./markdown.ts');
  const html = await Promise.all([
    ...prose.map((el) => renderMarkdown(samples[el.dataset.markdown!])),
    ...code.map((el) => highlightInline(codeSnippet, el.dataset.highlight!)),
  ]);
  if (run !== pass) return;
  prose.forEach((el, i) => {
    el.innerHTML = html[i];
    el.removeAttribute('data-markdown');
  });
  code.forEach((el, i) => {
    el.insertAdjacentHTML('beforeend', html[prose.length + i]);
    el.removeAttribute('data-highlight');
  });
  canvas.removeAttribute('aria-busy');
  $('code').textContent = markup(canvas).replace(/></g, '>\n<');
}

function applyTheme() {
  if (st.mode) root.dataset.theme = st.mode;
  else delete root.dataset.theme;
  root.dataset.accent = st.accent;
  $('mode').querySelectorAll<MkEl>('mk-tab').forEach((b) => (b.selected = b.dataset.m === st.mode));
  $('sw').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.a === st.accent)));
  render(<Tokens />, $('tokens'));
}
function renderCtls() {
  render(<Controls s={story()} p={props()} />, $('ctls'));
}
function renderStage() {
  const s = story(), p = props(), view = () => s.r(p, { dark: isDark() });
  $('sname').textContent = s.name;
  $('sdesc').textContent = s.desc;
  $('canvas').classList.toggle('roomy', !!s.roomy);
  render(<>{s.wrap ? s.wrap(p, view()) : view()}</>, $('canvas'));
  // indeterminate は属性がないので、作例ではスクリプトで立てる
  $('canvas').querySelectorAll<HTMLInputElement>('[data-indeterminate]').forEach((i) => (i.indeterminate = true));
  // The markup is taken from a copy that is never connected, so the components leave it as written.
  const copy = document.createElement('div');
  render(<>{view()}</>, copy);
  $('code').textContent = markup(copy).replace(/></g, '>\n<');
  render(<Extra s={s} p={p} />, $('extra'));
  void fillAsync($('canvas'));
  $('list').querySelectorAll<MkEl>('mk-list-item').forEach((i) => (i.selected = i.getAttribute('value') === s.id));
}
function setAccent(id: string) {
  st.accent = id;
  save();
  applyTheme();
}
function setProp(k: string, v: string) {
  const id = story().id;
  st.props[id] = { ...st.props[id], [k]: v };
  save();
  renderStage();
}

render(<Swatches />, $('sw'));
render(<>{stories.map((s) => <mk-list-item value={s.id}>{s.name}</mk-list-item>)}</>, $('list'));
// メニュー：左上の Menu button で左のサイドパネル（部品とその他）を開け閉めする。モーダルではないので、
// 開いている間もヘッダーとページは操作できる。部品を List で選ぶか、パネルの中かメニューボタンで Esc を押すと閉じる
const setNav = (open: boolean) => {
  $('nav').hidden = !open;
  root.toggleAttribute('data-nav-open', open);
  $<MkEl>('menu').expanded = open;
  if (open) requestAnimationFrame(() => $('list').querySelector<HTMLElement>('mk-list-item[selected]')?.focus());
};
$('menu').addEventListener('click', () => setNav(Boolean($('nav').hidden)));
// Esc は、フォーカスがパネルの中かメニューボタンにあるときだけ閉じる（ほかの部品の Esc とぶつけない）
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('nav').hidden) return;
  const path = e.composedPath();
  if (!path.includes($('nav')) && !path.includes($('menu'))) return;
  setNav(false);
  $('menu').focus();
});
$('list').addEventListener('mk-change', (e) => {
  st.story = (e as CustomEvent).detail.value;
  save();
  renderCtls();
  renderStage();
  setNav(false);
});
$('mode').addEventListener('mk-change', (e) => {
  st.mode = (e as CustomEvent).detail.tab.dataset.m;
  save();
  applyTheme();
  if (st.story === 'toggle') renderStage();
});
$('canvas').addEventListener('click', (e) => {
  if (e.composedPath().some((n) => n instanceof HTMLAnchorElement)) e.preventDefault();
  const t = e.target as Element;
  if (t.closest('#demo-open')) $<MkEl>('demo-dialog').show();
  if (t.closest('#demo-dialog [data-close]')) $<MkEl>('demo-dialog').close();
  if (t.closest('#demo-splash-open')) $<MkEl>('demo-splash').open = true;
  if (t.closest('#demo-splash-close')) $<MkEl>('demo-splash').close();
});
// Toast の閉じるボタンは mk-close を出すだけなので、カタログが取り除く
// Theme toggle は自分の theme を切り替えて mk-change を出すので、カタログはページの表示モードを合わせる
$('canvas').addEventListener('mk-change', (e) => {
  if ((e.target as Element).id !== 'demo-toggle') return;
  st.mode = (e as CustomEvent).detail.theme;
  save();
  applyTheme();
  renderStage();
});
$('canvas').addEventListener('mk-close', (e) => {
  if ((e.target as Element).localName === 'mk-toast') (e.target as Element).remove();
});
$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('code').textContent ?? '');
    $('copy').textContent = 'コピーしました';
  } catch {
    $('copy').textContent = 'コピーできませんでした';
  }
  setTimeout(() => ($('copy').textContent = 'コピー'), 1500);
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (st.story === 'toggle') renderStage();
});
applyTheme();
renderCtls();
renderStage();

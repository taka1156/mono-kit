// The site's header and side panel, shared by the catalog (main.tsx) and the OGP API sample page
// (ogp/ogp.tsx): the menu button, the display-mode tabs and the accent swatches in the header, and
// the トークン / 部品 / その他 groups in the panel. The display mode, the accent and the current view
// are kept in localStorage ('catalog'), so both pages show the same theme. On a page other than the
// catalog, picking an item in the panel stores it and opens the catalog (onPick is not given).
import { render } from 'hono/jsx/dom';
import { stories, type Props } from './stories.tsx';
import './shell.css';

export type Theme = '' | 'light' | 'dark';
export const ACCENTS: [id: string, name: string, dark: string, light: string][] = [
  ['teal', 'ティール', '#4fd8d0', '#0e7470'], ['cyan', 'シアン', '#00d4ff', '#006aa3'], ['sky', 'スカイ', '#79c0ff', '#0969da'], ['indigo', 'インディゴ', '#9aa8ff', '#4a4fd0'],
  ['lavender', 'ラベンダー', '#b392f0', '#6f42c1'], ['orchid', 'オーキッド', '#e08cf5', '#9b2ba8'], ['pink', 'ピンク', '#ff79c6', '#b5307a'],
];
// view: 'tokens' shows the token list (from the トークン group) in place of a component.
export type State = { story: string; view?: 'tokens'; mode: Theme; accent: string; props: Record<string, Props> };
type MkEl = HTMLElement & { selected?: boolean; expanded?: boolean };

export function loadState(): State {
  const st: State = { story: 'button', mode: '', accent: 'cyan', props: {} };
  try {
    Object.assign(st, JSON.parse(localStorage.getItem('catalog') || '{}'));
  } catch {}
  return st;
}
export function saveState(st: State) {
  try {
    localStorage.setItem('catalog', JSON.stringify(st));
  } catch {}
}

export const Bar = () => (
  <div class="bar">
    <div class="start"><mk-menu-button id="menu" label="メニュー"></mk-menu-button></div>
    <h1>MonoKit</h1>
    <div class="tools">
      <mk-tabs label="表示モード" id="mode"><mk-tab data-m="">自動</mk-tab><mk-tab data-m="light">ライト</mk-tab><mk-tab data-m="dark">ダーク</mk-tab></mk-tabs>
      <div class="swatches" id="sw" aria-label="アクセント色"></div>
    </div>
  </div>
);

export const Nav = () => (
  <aside class="nav" id="nav" aria-label="メニュー" hidden>
    <mk-accordion>
      <details open><summary>トークン</summary><mk-list id="tlist" label="トークン"><mk-list-item value="tokens">トークン一覧</mk-list-item></mk-list></details>
      <details open><summary>部品</summary><mk-list id="list" label="部品"></mk-list></details>
      <details open><summary>その他</summary><mk-nav direction="vertical" variant="plain"><a href="./ogp">OGP 取得 API のサンプル</a></mk-nav></details>
    </mk-accordion>
  </aside>
);

type Options = {
  /** Called after the theme or the accent is applied. */
  onTheme?: () => void;
  /** Called with the picked item ('tokens' or a story id); without it the catalog is opened. */
  onPick?: (item: { view: 'tokens' } | { story: string }) => void;
};

/** Wires the header and the side panel rendered by Bar and Nav. Returns the functions the page needs. */
export function setupShell(st: State, { onTheme, onPick }: Options = {}) {
  const root = document.documentElement;
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  // A preset kept from an older version of the catalog may be gone: fall back to the default.
  if (!ACCENTS.some((a) => a[0] === st.accent)) st.accent = 'cyan';
  // サイドパネルはヘッダー（.bar）の下に出す（shell.css の .nav）。その高さを --bar-h に入れておく
  {
    const bar = document.querySelector<HTMLElement>('body > .bar')!;
    new ResizeObserver(() => root.style.setProperty('--bar-h', `${bar.offsetHeight}px`)).observe(bar);
  }

  function applyTheme() {
    if (st.mode) root.dataset.theme = st.mode;
    else delete root.dataset.theme;
    root.dataset.accent = st.accent;
    $('mode').querySelectorAll<MkEl>('mk-tab').forEach((b) => (b.selected = b.dataset.m === st.mode));
    $('sw').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.a === st.accent)));
    onTheme?.();
  }
  function setAccent(id: string) {
    st.accent = id;
    saveState(st);
    applyTheme();
  }

  render(
    <>
      {ACCENTS.map(([id, name, dark, light]) => (
        <button class="sw" type="button" data-a={id} style={`--d:${dark};--l:${light}`} title={name} aria-label={name} onClick={() => setAccent(id)}></button>
      ))}
    </>,
    $('sw'),
  );
  render(<>{stories.map((s) => <mk-list-item value={s.id}>{s.name}</mk-list-item>)}</>, $('list'));

  // メニュー：左上の Menu button で左のサイドパネル（トークン・部品・その他）を開け閉めする。モーダルではないので、
  // 開いている間もヘッダーとページは操作できる。項目を List で選ぶか、パネルの中かメニューボタンで Esc を押すと閉じる
  const setNav = (open: boolean) => {
    $('nav').hidden = !open;
    root.toggleAttribute('data-nav-open', open);
    $<MkEl>('menu').expanded = open;
    if (open) requestAnimationFrame(() => $('nav').querySelector<HTMLElement>('mk-list-item[selected]')?.focus());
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
  const pick = (item: { view: 'tokens' } | { story: string }) => {
    if ('view' in item) st.view = item.view;
    else {
      st.story = item.story;
      delete st.view;
    }
    saveState(st);
    if (!onPick) {
      location.href = './';
      return;
    }
    onPick(item);
    setNav(false);
  };
  $('list').addEventListener('mk-change', (e) => pick({ story: (e as CustomEvent).detail.value }));
  $('tlist').addEventListener('mk-change', () => pick({ view: 'tokens' }));
  $('mode').addEventListener('mk-change', (e) => {
    st.mode = (e as CustomEvent).detail.tab.dataset.m;
    saveState(st);
    applyTheme();
  });
  applyTheme();
  return { applyTheme };
}

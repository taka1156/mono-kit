// Finished screen examples for AI agents: which components a screen uses, how they are laid
// out and where the app's own logic (events, fetching, validation) goes. Each pattern becomes
// a whole page in the distribution docs (with the install tags) and is rendered in the
// Playwright tests to check that it uses only existing tags, attributes and slots.
// The page layout CSS below is the consumer's own CSS, so it may use the tokens freely.

export type PatternId = 'dashboard' | 'form' | 'list' | 'settings';

export type Pattern = {
  id: PatternId;
  name: string;
  purpose: string;
  /** How to pick components for this kind of screen. */
  howToChoose: string[];
  /** The page's own layout CSS. */
  style: string;
  body: string;
  /** The page's own logic (a module script). */
  script: string;
};

export const patterns: Pattern[] = [
  {
    id: 'dashboard',
    name: 'ダッシュボード',
    purpose: '使用量や状態を一目で見せ、気になる項目へ進ませる画面。',
    howToChoose: [
      '区画は mk-panel。見出しの横に状態の mk-pill を置く',
      '上限のある数値は mk-meter（80% 以上で自動で warn 色）。数値だけなら mk-text の strong',
      '期間や種類の切り替えは mk-tabs、ページ間の移動は mk-nav',
      '注意が要るものは mk-callout、最近の出来事は mk-table か mk-feed',
      '表示モードの切り替えは mk-theme-toggle（処理は使う側）',
    ],
    style: `.top { display: flex; flex-wrap: wrap; gap: var(--space-4); align-items: center; justify-content: space-between; padding: var(--space-4) var(--space-6); background: var(--surface); border-bottom: 1px solid var(--line); }
.top h1 { margin: 0; font-size: var(--text-lg); }
main { display: grid; gap: var(--space-6); padding: var(--space-6); max-width: 1100px; margin: 0 auto; }
.cards { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); }
.big { margin: 0; font-size: var(--text-lg); font-weight: 700; }`,
    body: `<header class="top">
  <mk-heading variant="accent"><h1>利用状況</h1></mk-heading>
  <mk-nav>
    <a href="#" aria-current="page">概要</a>
    <a href="#">レポート</a>
    <a href="#">設定</a>
  </mk-nav>
  <mk-theme-toggle id="theme" label="表示モードを切り替える"></mk-theme-toggle>
</header>
<main>
  <mk-tabs id="period" label="集計する期間">
    <mk-tab selected>今日</mk-tab>
    <mk-tab>今週</mk-tab>
    <mk-tab>今月</mk-tab>
  </mk-tabs>
  <mk-callout kind="warn"><span slot="title">上限に近づいています</span>ストレージの使用量が 85% を超えました。</mk-callout>
  <div class="cards">
    <mk-panel>
      <span slot="header">リクエスト</span>
      <mk-pill slot="header" level="ok">正常</mk-pill>
      <p class="big" id="requests">12,480</p>
      <mk-text tone="muted">前の期間より 8% 増えました。</mk-text>
    </mk-panel>
    <mk-panel>
      <span slot="header">ストレージ</span>
      <mk-pill slot="header" level="warn">注意</mk-pill>
      <mk-meter value="8.6" max="10" unit="GB">使用量<span slot="legend">バーは上限に対する割合</span></mk-meter>
    </mk-panel>
    <mk-panel>
      <span slot="header">処理時間</span>
      <mk-pill slot="header" level="ok">正常</mk-pill>
      <mk-meter value="42" max="100" unit="%">CPU</mk-meter>
    </mk-panel>
  </div>
  <mk-panel>
    <span slot="header">最近の出来事</span>
    <mk-table>
      <table>
        <thead><tr><th>日時</th><th>内容</th><th>状態</th></tr></thead>
        <tbody>
          <tr><td>2026-01-10 09:12</td><td>バックアップが終わりました</td><td><mk-pill level="ok">完了</mk-pill></td></tr>
          <tr><td>2026-01-09 22:40</td><td>容量の警告を送りました</td><td><mk-pill level="warn">注意</mk-pill></td></tr>
        </tbody>
      </table>
    </mk-table>
  </mk-panel>
</main>`,
    script: `// 表示モード: 部品は切り替えない。使う側が data-theme と theme 属性を書き換える
const root = document.documentElement;
const toggle = document.getElementById('theme');
const dark = () => root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
toggle.setAttribute('theme', dark() ? 'dark' : 'light');
toggle.addEventListener('click', () => {
  root.dataset.theme = dark() ? 'light' : 'dark';
  toggle.setAttribute('theme', root.dataset.theme);
});

// 期間の切り替え: 集計し直すのはアプリ側の処理
const totals = ['12,480', '81,302', '340,915'];
document.getElementById('period').addEventListener('mk-change', (e) => {
  document.getElementById('requests').textContent = totals[e.detail.index];
});`,
  },
  {
    id: 'form',
    name: 'フォーム',
    purpose: '項目を入力して送信する画面。検証と送信はアプリ側が持つ。',
    howToChoose: [
      '入力欄は mk-field の中に label と mk-input / mk-textarea / mk-select を書く（ネイティブの要素は light DOM）',
      '少ない選択肢は mk-radio-group、多い選択肢は mk-select',
      '送信時にまとめて反映するオン/オフは mk-checkbox（すぐ効く設定なら mk-switch）',
      'エラーは項目ごとに slot="error" と aria-invalid="true"、まとめての説明は mk-callout の danger',
      '送信の結果は mk-toast で知らせる。mk-button は form の送信ボタンにならないので requestSubmit() を呼ぶ',
    ],
    style: `main { display: grid; gap: var(--space-5); padding: var(--space-6); max-width: 560px; margin: 0 auto; }
form { display: grid; gap: var(--space-5); }
.actions { display: flex; flex-wrap: wrap; gap: var(--space-3); justify-content: flex-end; }`,
    body: `<main>
  <mk-heading variant="bar"><h1>お問い合わせ</h1></mk-heading>
  <mk-callout kind="danger" id="summary" hidden><span slot="title">入力を確かめてください</span>赤い枠の項目を直すと送信できます。</mk-callout>
  <form id="contact" novalidate>
    <mk-field required>
      <label for="name">名前</label>
      <mk-input><input id="name" name="name" type="text" required autocomplete="name"></mk-input>
      <span slot="error" hidden>名前を入れてください</span>
    </mk-field>
    <mk-field required>
      <label for="email">メールアドレス</label>
      <mk-input><input id="email" name="email" type="email" required autocomplete="email"></mk-input>
      <span slot="hint">返信はこのアドレスに届きます</span>
      <span slot="error" hidden>メールアドレスの形で入れてください</span>
    </mk-field>
    <mk-field>
      <label for="topic">種類</label>
      <mk-select><select id="topic" name="topic"><option>使い方</option><option>不具合</option><option>その他</option></select></mk-select>
    </mk-field>
    <mk-field required>
      <label for="body">内容</label>
      <mk-textarea><textarea id="body" name="body" required maxlength="500"></textarea></mk-textarea>
      <span slot="hint">500 文字まで</span>
      <span slot="error" hidden>内容を入れてください</span>
    </mk-field>
    <mk-radio-group direction="row">
      <span slot="legend">返信の方法</span>
      <mk-radio><input type="radio" name="reply" id="reply-mail" value="mail" checked><label for="reply-mail">メール</label></mk-radio>
      <mk-radio><input type="radio" name="reply" id="reply-none" value="none"><label for="reply-none">不要</label></mk-radio>
    </mk-radio-group>
    <mk-checkbox><input type="checkbox" id="copy" name="copy"><label for="copy">控えを自分にも送る</label></mk-checkbox>
    <div class="actions">
      <mk-button variant="ghost" id="reset">クリア</mk-button>
      <mk-button variant="primary" id="send">送信する</mk-button>
    </div>
  </form>
</main>
<mk-toast-region></mk-toast-region>`,
    script: `const form = document.getElementById('contact');
const summary = document.getElementById('summary');
const send = document.getElementById('send');

// mk-button は type="button" なので、送信は requestSubmit() で始める
send.addEventListener('click', () => form.requestSubmit());
document.getElementById('reset').addEventListener('click', () => form.reset());

// 検証はアプリ側の処理。部品には aria-invalid と slot="error" で結果を見せるだけ
function check() {
  let ok = true;
  for (const input of form.querySelectorAll('input, textarea, select')) {
    const error = input.closest('mk-field')?.querySelector('[slot="error"]');
    const valid = input.checkValidity();
    if (valid) input.removeAttribute('aria-invalid');
    else input.setAttribute('aria-invalid', 'true');
    if (error) error.hidden = valid;
    ok &&= valid;
  }
  summary.hidden = ok;
  return ok;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!check()) return;
  send.loading = true;
  await new Promise((r) => setTimeout(r, 500)); // ここをアプリの送信処理に置き換える
  send.loading = false;
  form.reset();
  toast('ok', '送信しました', '内容を受け付けました。');
});

// 通知: 出す・消すのは使う側
const region = document.querySelector('mk-toast-region');
region.addEventListener('mk-close', (e) => e.target.remove());
function toast(tone, title, text) {
  const t = document.createElement('mk-toast');
  t.setAttribute('tone', tone);
  t.setAttribute('close-label', '閉じる');
  const head = document.createElement('span');
  head.slot = 'title';
  head.textContent = title;
  t.append(head, text);
  region.append(t);
  setTimeout(() => t.remove(), 5000);
}`,
  },
  {
    id: 'list',
    name: '一覧画面',
    purpose: 'データを取得して表で見せる画面。読み込み中・0 件・失敗の 3 つの状態を持つ。',
    howToChoose: [
      '列を持つデータは mk-table、タイトルと日付の一覧なら mk-feed',
      '読み込み中は mk-loading（skeleton で表の形の仮表示）',
      '0 件は mk-empty（表の中なら colspan のセル 1 つに入れる）',
      '取得の失敗は mk-callout の danger と、やり直しの mk-button',
      '行の操作が多いときは mk-dropdown、1〜2 個なら data-actions のセルに mk-button を並べる',
      '取得・並べ替え・絞り込み・ページ送りはアプリ側の処理',
    ],
    style: `main { display: grid; gap: var(--space-5); padding: var(--space-6); max-width: 960px; margin: 0 auto; }
.head { display: flex; flex-wrap: wrap; gap: var(--space-4); align-items: center; justify-content: space-between; }
.head h1 { margin: 0; font-size: var(--text-lg); }`,
    body: `<main>
  <div class="head">
    <mk-heading><h1>プロジェクト</h1></mk-heading>
    <mk-button variant="secondary" id="reload">読み込み直す</mk-button>
  </div>

  <div id="loading"><mk-loading kind="skeleton"></mk-loading></div>

  <mk-callout kind="danger" id="error" hidden>
    <span slot="title">一覧を読み込めませんでした</span>
    通信の状態を確かめてから、もう一度読み込んでください。
    <p><mk-button size="sm" variant="secondary" id="retry">もう一度読み込む</mk-button></p>
  </mk-callout>

  <mk-table id="table" hidden>
    <table>
      <thead><tr><th aria-sort="ascending">名前</th><th data-num>件数</th><th>状態</th><th data-actions>操作</th></tr></thead>
      <tbody id="rows"></tbody>
      <tbody id="empty" hidden>
        <tr><td colspan="4">
          <mk-empty>
            <span slot="title">まだプロジェクトがありません</span>
            最初のプロジェクトを作ると、ここに一覧が出ます。
            <mk-button slot="action" size="sm">プロジェクトを作る</mk-button>
          </mk-empty>
        </td></tr>
      </tbody>
    </table>
  </mk-table>
</main>
<template id="row">
  <tr>
    <td data-name></td>
    <td data-num></td>
    <td><mk-pill></mk-pill></td>
    <td data-actions>
      <mk-dropdown placement="left">
        <mk-button slot="trigger" size="sm" variant="ghost">操作</mk-button>
        <mk-menu-item value="open">開く</mk-menu-item>
        <mk-menu-item value="rename">名前を変える</mk-menu-item>
        <hr>
        <mk-menu-item value="delete" danger>削除する</mk-menu-item>
      </mk-dropdown>
    </td>
  </tr>
</template>`,
    script: `// 取得はアプリ側の処理。ここではサンプルのデータを少し待って返す
async function fetchItems() {
  await new Promise((r) => setTimeout(r, 400));
  return [
    { id: 'a', name: 'プロジェクト A', count: 1204, level: 'ok', status: '正常' },
    { id: 'b', name: 'プロジェクト B', count: 86, level: 'warn', status: '注意' },
  ];
}

const $ = (id) => document.getElementById(id);
// 状態ごとに見せる要素を切り替える: loading / error / empty / data
function show(state) {
  $('loading').hidden = state !== 'loading';
  $('error').hidden = state !== 'error';
  $('table').hidden = state !== 'empty' && state !== 'data';
  $('empty').hidden = state !== 'empty';
  $('rows').hidden = state !== 'data';
}

async function load() {
  show('loading');
  try {
    const items = await fetchItems();
    $('rows').replaceChildren(
      ...items.map((item) => {
        const tr = $('row').content.firstElementChild.cloneNode(true);
        tr.dataset.id = item.id;
        tr.querySelector('[data-name]').textContent = item.name;
        tr.querySelector('[data-num]').textContent = item.count.toLocaleString('ja-JP');
        const pill = tr.querySelector('mk-pill');
        pill.setAttribute('level', item.level);
        pill.textContent = item.status;
        return tr;
      }),
    );
    show(items.length ? 'data' : 'empty');
  } catch {
    show('error');
  }
}

// 行の操作: mk-dropdown の mk-select を受けて、アプリ側の処理を呼ぶ
$('rows').addEventListener('mk-select', (e) => {
  const id = e.target.closest('tr').dataset.id;
  console.info('操作', e.detail.value, id);
});
$('reload').addEventListener('click', load);
$('retry').addEventListener('click', load);
load();`,
  },
  {
    id: 'settings',
    name: '設定画面',
    purpose: '項目ごとにすぐ反映される設定を並べる画面。',
    howToChoose: [
      '設定の区分は左の mk-nav（direction="vertical"）、まとまりは mk-panel',
      'すぐ効くオン/オフは mk-switch、選択肢は mk-select か mk-radio-group',
      '普段は使わない設定は mk-accordion に入れて閉じておく',
      '取り消せない操作は danger の mk-button から mk-dialog で確認する',
      '反映できたことは mk-toast で短く知らせる。保存の処理はアプリ側',
    ],
    style: `.layout { display: grid; gap: var(--space-6); grid-template-columns: minmax(0, 200px) minmax(0, 1fr); padding: var(--space-6); max-width: 960px; margin: 0 auto; }
@media (max-width: 640px) { .layout { grid-template-columns: minmax(0, 1fr); } }
.sections { display: grid; gap: var(--space-5); }
.stack { display: grid; gap: var(--space-4); }`,
    body: `<div class="layout">
  <mk-nav direction="vertical">
    <a href="#" aria-current="page">全般</a>
    <a href="#">通知</a>
    <a href="#">データ</a>
  </mk-nav>
  <div class="sections">
    <mk-panel>
      <span slot="header">全般</span>
      <div class="stack">
        <mk-switch><input type="checkbox" role="switch" id="autosave" name="autosave" checked><label for="autosave">自動で保存する</label></mk-switch>
        <mk-field>
          <label for="lang">表示する言語</label>
          <mk-select><select id="lang" name="lang"><option value="ja">日本語</option><option value="en">English</option></select></mk-select>
        </mk-field>
        <mk-radio-group direction="row">
          <span slot="legend">一覧の件数</span>
          <mk-radio><input type="radio" name="size" id="size-20" value="20" checked><label for="size-20">20 件</label></mk-radio>
          <mk-radio><input type="radio" name="size" id="size-50" value="50"><label for="size-50">50 件</label></mk-radio>
        </mk-radio-group>
      </div>
    </mk-panel>
    <mk-panel>
      <span slot="header">詳細</span>
      <mk-accordion>
        <details><summary>データの書き出し</summary><mk-text>すべてのデータを 1 つのファイルに書き出します。</mk-text></details>
        <details><summary>データを消す</summary><div class="stack"><mk-text>消したデータは元に戻せません。</mk-text><p><mk-button variant="danger" id="ask-delete">データを消す</mk-button></p></div></details>
      </mk-accordion>
    </mk-panel>
  </div>
</div>
<mk-dialog id="confirm" size="sm" close-label="閉じる">
  <span slot="header">データを消しますか</span>
  <mk-text>消したデータは元に戻せません。</mk-text>
  <mk-button slot="footer" variant="secondary" data-close>キャンセル</mk-button>
  <mk-button slot="footer" variant="danger" id="do-delete">消す</mk-button>
</mk-dialog>
<mk-toast-region></mk-toast-region>`,
    script: `const region = document.querySelector('mk-toast-region');
region.addEventListener('mk-close', (e) => e.target.remove());
function saved() {
  const t = document.createElement('mk-toast');
  t.setAttribute('tone', 'ok');
  t.setAttribute('close-label', '閉じる');
  t.textContent = '設定を保存しました';
  region.append(t);
  setTimeout(() => t.remove(), 3000);
}

// すぐ反映する設定: 入力欄の change を受けて、アプリ側が保存する
document.querySelector('.sections').addEventListener('change', (e) => {
  console.info('保存', e.target.name, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
  saved();
});

// 取り消せない操作はダイアログで確かめる
const confirm = document.getElementById('confirm');
document.getElementById('ask-delete').addEventListener('click', () => confirm.show());
confirm.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) confirm.close();
  if (e.target.closest('#do-delete')) {
    confirm.close();
    console.info('削除'); // ここをアプリの削除処理に置き換える
  }
});`,
  },
];

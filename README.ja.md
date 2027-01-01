# mono-kit

[English](README.md)

汎用の UI 部品のセットです。「モノクロ＋アクセント 1 色」を土台にしています。

部品は `packages/mono-kit/src/components/` にある Lit の Web Components です（部品ごとに 1 フォルダ、タグは `mk-*`）。カタログのページ（`/catalog`。`apps/frontend/src/catalog.html` は head とスクリプトの読み込みだけで、ページの枠・作例・動きは `apps/frontend/src/app/` に `hono/jsx/dom` で書いています）では、Storybook 風に部品を選び、種類や状態を切り替えて見た目を確かめられます。npm にはまだ公開していません。

## リポジトリの構成

pnpm のワークスペースです（`pnpm-workspace.yaml`。pnpm の版は `package.json` の `packageManager` で固定しています）。コマンドは [Vite+](https://viteplus.dev/) の `vp` で回します（devcontainer には入っています）。一番上で一度 `vp install` を回し、下のコマンドも一番上で回します。

| フォルダ | パッケージ | 中身 |
| --- | --- | --- |
| `packages/mono-kit/` | `mono-kit` | 部品、`src/tokens.css`、文書のメタデータ（`src/catalog/`）、OGP 取得 API のハンドラー（`src/ogp/`、`mono-kit/ogp`）、配布物のビルド（`scripts/`）。Lit、`@lit/react`、cheerio は同梱し、`react` と `hono` は省略できる peer dependency |
| `apps/frontend/` | `@mono-kit/frontend` | ページ（Vite、`hono/jsx/dom`）：カタログ（marked、marked-alert、Shiki を使う）と OGP 取得 API のサンプルページ、Playwright のテスト |
| `apps/backend/` | `@mono-kit/backend` | Cloudflare Worker（Hono、`mono-kit/ogp` を使う OGP 取得 API `/api/ogp`）と、カタログと配布物をまとめるサイトのビルド |

カタログは `mono-kit` パッケージのソースから部品をバンドルします（`import 'mono-kit'`、`mono-kit/tokens.css`）。サイトのビルドは `_headers` にパッケージの文書ツール（`mono-kit/kit/*`）を使います。

| コマンド | すること |
| --- | --- |
| `vp run dev` | カタログの Vite 開発サーバー |
| `vp run build` | サイト全体を `apps/backend/dist-site/` に出す（[AI 向けの配布物](#ai-向けの配布物)） |
| `vp run preview` | `apps/frontend/dist/` に出たカタログを開く（`vp run build` のあと） |
| `vp check` | 整形・lint・型のチェック（`vp check --fix` で直す） |
| `vp run lint:css` | 部品のスタイルとカタログの HTML・CSS に Stylelint |
| `vp run test:visual` | Playwright のテスト（[見た目の差分テスト](#見た目の差分テスト)） |
| `vp run test`、`vp run dev:backend` | テスト（OGP 取得 API と Worker のルートを含む）と wrangler dev（`vp run build` のあと） |

## 方針

- 土台はモノクロで、アクセントは 1 色だけ。色で強調する部品はすべて同じ `--accent` を使います。
- ダーク・ライトの両方に対応します（`color-scheme` と `light-dark()`）。
- 部品は CSS 変数だけを参照し、自分では色を固定しません。
- 値を固定するのは使う側の自由です（`:root` に `--accent` を置く、`data-accent` のプリセットを 1 つ選ぶなど）。
- 状態色（`--ok` / `--warn` / `--ng`）はアクセントと別枠にして、状態の区別がつくようにしています。

## トークン（CSS 変数）

定義は `packages/mono-kit/src/tokens.css` にあり、カタログと配布物のビルドで共有します。

| 変数 | 用途 |
| --- | --- |
| `--bg` | ページの背景 |
| `--surface` | パネル・カード・バー |
| `--fg` | 本文 |
| `--fg-2` | 補助テキスト |
| `--line` | 枠線・区切り線 |
| `--chip` | 控えめな塗り（タグ、バーの下地、コード） |
| `--accent` | アクセント色（1 色） |
| `--on-accent` | アクセントの塗りの上の文字 |
| `--accent-soft` | アクセントの 14%（ホバー・選択中の背景） |
| `--ok` / `--warn` / `--ng` | 状態色 |
| `--on-ng` | `--ng` の塗りの上の文字 |
| `--space-1` … `--space-6` | 余白（2 / 4 / 8 / 12 / 16 / 24px） |
| `--radius-sm` / `--radius-md` / `--radius-full` | 角丸（8px / 10px / 999px）。`--radius` は `--radius-md` と同じ |
| `--text-xs` … `--text-lg` | 文字サイズ（.75rem / .85rem / 1rem / 1.4rem） |
| `--font` / `--mono` | 本文と等幅のフォント |

`--accent` は `--ac-d`（ダーク）と `--ac-l`（ライト）から作るので、使う側はこの 2 つか `--accent` を直接上書きできます。

## アクセントのプリセット

`<html>` の `data-accent` で 7 組から選びます（ダーク／ライト）。

| プリセット | ダーク | ライト |
| --- | --- | --- |
| `teal` | `#4fd8d0` | `#0e7470` |
| `cyan` | `#00d4ff` | `#006aa3` |
| `sky` | `#79c0ff` | `#0969da` |
| `indigo` | `#9aa8ff` | `#4a4fd0` |
| `lavender` | `#b392f0` | `#6f42c1` |
| `orchid` | `#e08cf5` | `#9b2ba8` |
| `pink` | `#ff79c6` | `#b5307a` |

モードを固定したいときは `<html>` に `data-theme="light"` か `data-theme="dark"` を付けます。付けなければ OS の設定に従います。

## カタログにある部品

| 部品 | タグ |
| --- | --- |
| Button | `mk-button`（`slot="icon"` でアイコン、アイコンだけなら `label`、`loading`） |
| Link | `mk-link`（`slot="icon"` でアイコン、アイコンだけなら `label` で四角いアイコンのリンク） |
| Heading | `mk-heading`（見出し要素を包む） |
| Text | `mk-text` |
| Status pill | `mk-pill` |
| Tag | `mk-tag`（中に `a` を書くとタグの形のリンク。`a` の `aria-current` で今の分類。アイコンは `slot="icon"`） |
| Callout | `mk-callout` |
| Panel | `mk-panel` |
| Tabs | `mk-tabs` と `mk-tab`（ほかの面の中では `frame="none"` で枠を外す） |
| Meter | `mk-meter` |
| Seek bar | `mk-seek`（range の入力でできた位置のバー。動かしている間は `mk-input`、手を離すと `mk-change`） |
| Link card | `mk-link-card` |
| Feed list | `mk-feed` と `mk-feed-item`（項目がないときは `slot="empty"` の中身を出す） |
| Nav | `mk-nav`（リンクを包む。`variant="pill"` で今のページをアクセントで塗る。ヘッダーやドロワーの中では `frame="none"` で枠を外す） |
| App bar | `mk-app-bar`（サイトのヘッダー。`slot="brand"`・既定の slot（ナビ）・`slot="actions"`・`slot="menu"`。`collapse` より狭いとナビを隠してメニューのボタンを出す。`sticky`） |
| Table of contents | `mk-toc`（見出しへのリンクを包む目次。今読んでいる見出しのリンクに `aria-current="location"`。`data-level="3"` で一段下げる） |
| Menu button | `mk-menu-button`（三本線のアイコン。`expanded` で × になる） |
| List | `mk-list` と `mk-list-item` |
| Loading | `mk-loading` |
| Theme toggle | `mk-theme-toggle` |
| Accent picker | `mk-accent-picker` と `mk-accent`（`data-accent` のプリセットの色見本。ページを切り替えるのは使う側） |
| Code block | `mk-code`（色は `--code-*` 変数。Shiki の inline の出力をそのまま入れられる） |
| Table | `mk-table`（table 要素を包む。`th` の `aria-sort` で並び順の矢印、`data-num` で数値を右寄せ、最後のセルの `data-actions` で行の操作ボタンを右端に並べる） |
| Field | `mk-field`（ラベル・入力欄・補足・エラーを並べる。`required` で必須の印） |
| Dialog | `mk-dialog`（ネイティブの `<dialog>` を使うモーダル。`placement` の start / end / bottom でドロワーやシート） |
| Popover | `mk-popover`（`slot="trigger"` のボタンの横に出すネイティブの popover。`placement` は bottom / bottom-end / top / top-end / left / right） |
| Dropdown menu | `mk-dropdown` と `mk-menu-item`（区切りは `<hr>`） |
| Toast | `mk-toast-region` の中の `mk-toast`（region は画面に固定した読み上げ用の置き場所。通知を足し引きするのは使う側） |
| Accordion | `mk-accordion`（ネイティブの `details` を包む。同じ `name` で 1 つだけ開く） |
| Empty state | `mk-empty` |
| Card | `mk-card`（リンクではない内容のカード。`slot="image"` で画像、`slot="title"`、`slot="meta"`、中に本文、`slot="actions"` でボタン。置いた場所（grid のセルなど）いっぱいに広がる） |
| Prose | `mk-prose`（中に書いたリッチな HTML に見た目を付ける。Markdown を変換した h2〜h4・p・a・リスト・blockquote・code・pre・img・table・hr と、GFM のタスクリスト・取り消し線・アラート・details・Shiki のコードブロック。[marked と Shiki で Markdown を出す](#marked-と-shiki-で-markdown-を出す) を参照） |
| Avatar | `mk-avatar`（`img` を包んで丸く切り抜く。`size` は sm / md / lg） |
| Splash | `mk-splash`（画面全体に重ねて、中の `img`・`picture`・`svg` を中央に画面に収めて出す。`close()` で退場の動きの後に閉じて `mk-close` を出す。出す・閉じる判断は使う側） |
| Input | `mk-field` の中の `mk-input` |
| Textarea | `mk-field` の中の `mk-textarea` |
| Select | `mk-field` の中の `mk-select` |
| Checkbox | `mk-checkbox` |
| Radio group | `mk-radio-group` と `mk-radio` |
| Switch | `mk-switch` |

`packages/mono-kit/src/components/index.ts`（このワークスペースの中では `import 'mono-kit'`）を読み込むと全部が登録されます。種類や状態は属性で（どれも属性に反映される property でもあり、既定の見た目にも `variant="plain"` のような名前があります）、中身は slot で渡し、外から変えてよいのは CSS 変数と `::part()` だけです。フォームの部品は、ネイティブの要素を使う側が light DOM に書くので、そのままフォームに参加します（例：`<mk-field><label for="a">名前</label><mk-input><input id="a"></mk-input><span slot="hint">ヒント</span></mk-field>`）。書き方は各ファイルの先頭のコメントにあります。部品が出すイベントは `mk-<起きたこと>` の名前で、親へ伝わり shadow DOM の外にも出ます。今は `mk-tabs` と `mk-list` の `mk-change`、`mk-dialog` と `mk-toast` の `mk-close`、`mk-popover` と `mk-dropdown` の `mk-toggle`、`mk-dropdown` の `mk-select`、`mk-toc` の `mk-change`（今読んでいる見出しが変わったとき）、`mk-theme-toggle` の `mk-change`（自分の `theme` を切り替えて出す。ページの `data-theme` は使う側が付ける）です。部品が出すイベントは、それぞれのクラスの `static events` に並べてあります。

## marked と Shiki で Markdown を出す

mono-kit は Markdown の変換もコードの色付けも含みません。使う側が [marked](https://marked.js.org/)・[marked-alert](https://github.com/bent10/marked-extensions/tree/main/packages/alert)・[Shiki](https://shiki.style/) で GFM の Markdown を HTML にして `<mk-prose>` の中に入れると、`mk-prose` がその出力に見た目を付けます。

- marked（GFM は既定でオン）：見出し・本文・表・リンク・インラインコード・タスクリストのチェックボックス・`~~取り消し線~~`。Markdown に書いた `<details>` は `mk-accordion` の 1 項目と同じ見た目になります。
- marked-alert：`> [!NOTE]` などの GFM のアラートが `div.markdown-alert` になり、`mk-callout` の色になります（note は info、tip と important は point、warning は warn、caution は danger）。
- Shiki：`createCssVariablesTheme({ variablePrefix: '--code-' })` のテーマを使います。出力が `--code-foreground`・`--code-background`・`--code-token-*` の変数を読み、`mk-prose` と `mk-code` がそれをトークンから決めます（キーワードとリンクはアクセント、コメントと記号は `--fg-2`、文字列は `--fg` と `--fg-2` の中間、ほかは `--fg`）。`mk-code` には `codeToHtml` を `structure: 'inline'` で呼んだ span をそのまま入れます。
- OGP のカードは GFM の外なので、使う側がリンクを `mk-link-card` にします。

marked は HTML を無害化しないので、信用できない Markdown は DOMPurify などを通します。カタログの Prose の作例が動く実装です。`apps/frontend/src/app/markdown.ts` は Shiki を部品ごとに読み込み（`shiki/core`・JavaScript の正規表現エンジン・言語ごと）、Markdown にコードブロックがあるときだけ読み込みます。marked・marked-alert・Shiki は `apps/frontend` だけの依存で、`mono-kit` パッケージにも配布物にも入りません。

## カタログの開き方

- 手元で見る：`vp run dev` で Vite の開発サーバーを立てます（ページが TypeScript を読み込むので、ファイルを直接開いても動きません）。
- ビルド：`vp run build` でカタログも `apps/frontend/dist/` に出ます。`vp run preview` で開けます。
- オンラインで見る：`vp run build` で作ったサイトの `/catalog` で、Worker がカタログを出します。サイトの一番上（`/`、`apps/frontend/src/index.html` と `src/top/`）は mono-kit の紹介と各ページへの入口のトップページです。初回だけスプラッシュ（OGP 画像を動く SVG にしたもの）を出し、自動でフェードアウトします。`?debug=true` を付けると毎回出ます。古いカタログの URL `/?component=…` は `/catalog` に転送します（[Worker と OGP 取得 API](#worker-と-ogp-取得-api)）。

カタログは Google Fonts から Noto Sans JP と M PLUS 1 Code を読み込みます。選んだモード・アクセント・操作パネルの値は `localStorage` に保存されます。ページの文章はサンプルです。

## AI 向けの配布物

`vp run build` で `apps/backend/dist-site/`（Git 管理外）を出します。Workers Assets にそのまま置ける形で、一番上がページ（トップページとカタログ）、`cp/` の下が配布物です。`apps/backend/scripts/build-site.mjs` が次の順でビルドします。

1. 配布物（`packages/mono-kit` の `dist/`）とカタログ（`apps/frontend` の `dist/`）。互いには依存しておらず、どちらにも同じ `SITE_URL` を渡します。
2. そのあと、カタログを `dist-site/` に、配布物を `dist-site/cp/` に写し、`dist-site/_headers` を書きます。

| パス | 中身 |
| --- | --- |
| `/`・`/catalog`・`/ogp` | トップページ・カタログ・OGP 取得 API のサンプルページ（`apps/frontend/dist/` に出るカタログのビルドに `SITE_URL` を付けたもの） |
| `/cp/components.js` | 読み込むだけで `mk-*` 要素が全部登録される。部品は `/cp/chunks/` から import する |
| `/cp/mk-*.js` | 部品 1 つずつ（`/cp/mk-tabs.js` は `mk-tabs` と `mk-tab` を登録する）。その部品のチャンクと、それが使うチャンクだけを読み込む |
| `/cp/chunks/` | 上のファイルが import するモジュール。部品ごとに 1 つと、共有のもの（`shared-*.js` に Lit と部品が共有するコード）。名前にビルドごとに変わるハッシュが付くので、チャンクではなく `components.js` か `mk-*.js` を読み込む |
| `/cp/tokens.css` | `packages/mono-kit/src/tokens.css` の写し |
| `/cp/catalog.md`・`/cp/examples.md` | 全部品の API と作例、画面パターン（ダッシュボード・フォーム・一覧・設定画面）の完成形 |
| `/cp/custom-elements.json` | Custom Elements Manifest |
| `/cp/data.json` | 上のファイルの元になる文書のデータ（カタログのテストも読む） |
| `/_headers` | `/cp/*` に CORS と `no-cache` を付ける |

文書は日本語だけです。属性・property・イベント・slot・part は部品のコードから読み取り（`packages/mono-kit/scripts/kit/api.ts`）、コードにない判断の情報（用途・使う場面・作例・注意）は `packages/mono-kit/src/catalog/components.ts`、画面パターンは `packages/mono-kit/src/catalog/patterns.ts` に書きます。登録されたタグにメタデータがないときや、作例が存在しないタグ・属性・値・イベントを使っているときはビルドが失敗します。`.github/workflows/kit.yml` が pull request のたびに回します。公開先は既定で `https://mono-kit.taka1156.site/` で、`SITE_URL` で変えられます。TypeScript のファイルをそのまま実行するので、Node 22.18 以降が要ります。

### パッケージ（GitHub Release）

タグ `vX.Y.Z` を push すると（git からでも、GitHub で新しいタグのリリースを公開してもよい）`.github/workflows/release.yml` が動く。タグが `packages/mono-kit/package.json` の `version` と違えば失敗し、同じなら `packages/mono-kit` をビルドして、詰めた `mono-kit-X.Y.Z.tgz` をリリースに添付する（リリースがまだなければ作る）。パッケージの中身は `/cp/` のファイル（`components.js`、`mk-*.js`、`chunks/`、`tokens.css`、文書）に、React と Hono のラッパー（`react/`、`hono/` と、それらだけが import するチャンク）、`oxlint.js`、`ogp.js`（OGP 取得 API。`/cp/` では出さない）、`dist-types/` の型の宣言を足したもの。型の宣言は、vp pack が出す `components.d.ts`（`src/components/index.ts` が export する部品のクラスと、部品のファイルごとに宣言した `HTMLElementTagNameMap`。登録したタグに宣言がないとビルドが失敗する）と、同じく vp pack が出す部品別の入口、React・Hono のラッパー、OGP 取得 API の宣言（`mk-*.d.ts`、`react/`、`hono/`、`ogp.d.ts`）。`publishConfig.exports` がそれらを指し、workspace の中では今まで通りソースを使う。

ビルドのあるプロジェクトは、リリースの URL を依存に書く。

```json
"mono-kit": "https://github.com/taka1156/mono-kit/releases/download/v0.5.0/mono-kit-0.5.0.tgz"
```

`react`（17、18、19）と `hono`（5）は省略できる peer dependency なので、使うラッパーのほうを入れる。Lit と `@lit/react` はパッケージに同梱し、cheerio は `mono-kit/ogp` にだけ同梱している。

パッケージの入口は 9 種類。`mono-kit`、`mono-kit/hono`、`mono-kit/react` が全部の部品で、どれにも `/mk-<部品>`（`src/components/` の部品のフォルダ名。`mk-tabs` など）を付けると 1 つの部品になる。`mk-tabs` と一緒の `mk-tab`、`mk-dropdown` と一緒の `mk-menu-item` のように、ほかの部品と一緒に定義したタグには自分の入口がなく、その部品の入口に入っている。

| 入口 | 中身 |
| --- | --- |
| `mono-kit` | 全部の部品（`mk-*` 要素を全部登録する） |
| `mono-kit/mk-*` | 1 つの部品（`mono-kit/mk-tabs`） |
| `mono-kit/tokens.css` | トークン |
| `mono-kit/hono` | Hono のラッパー全部 |
| `mono-kit/hono/mk-*` | 1 つの部品の Hono のラッパー（`mono-kit/hono/mk-tabs`） |
| `mono-kit/react` | React のラッパー全部 |
| `mono-kit/react/mk-*` | 1 つの部品の React のラッパー（`mono-kit/react/mk-tabs`） |
| `mono-kit/oxlint` | oxlint のプラグイン |
| `mono-kit/ogp` | `mk-link-card` が `ogp-origin` で読む OGP 取得 API のハンドラー（サーバー用） |

#### 全部の部品

ブラウザ側のエントリーでだけ import する（読み込むと `mk-*` 要素が登録されるので、SSG のサーバー側では import しない）。

```ts
import "mono-kit";
import "mono-kit/tokens.css";
```

`import "mono-kit"` で `querySelector("mk-…")` と要素のプロパティ・メソッドにも型が付き、部品のクラスと部品ごとのイベントの対応表（`MkTabsEvents` など。部品が出す `mk-*` イベントごとの `detail`）も export される。

#### 一部の部品だけ

`mono-kit/mk-<部品>` はその部品と子のタグだけを登録し（`mono-kit/mk-tabs` は `mk-tabs` と `mk-tab`）、部品のクラスを `Mk…Element` の名前で、イベントの対応表と一緒に export する。`mono-kit` と同じく、ブラウザ側のエントリーでだけ import する。

```ts
import "mono-kit/mk-tabs";
import type { MkTabsElement, MkTabsEvents } from "mono-kit/mk-tabs";
```

#### Hono（hono/jsx）

`mono-kit/hono` にはタグごとのラッパー（`mk-tabs` → `MkTabs`）が全部あり、`mono-kit/hono/mk-<部品>` には 1 つの部品のラッパーがある。

```tsx
import { MkTab, MkTabs } from "mono-kit/hono";

<MkTabs label="Views" onChange={(event) => console.log(event.detail.index)}>
  <MkTab selected>One</MkTab>
  <MkTab>Two</MkTab>
</MkTabs>
```

ラッパーは部品の属性を型の付いた props で、標準の属性（`class`、`slot`、`aria-*` など）をそのまま受け取り、イベントごとにハンドラを 1 つ持つ（`mk-change` → `onChange`）。ハンドラの `event.detail` にはイベントの対応表から型が付く。`browser` 条件で解決したとき（`hono/jsx/dom` を使うブラウザ向けのビルド）はラッパーが要素を登録し、それ以外（Node や Workers）ではタグと属性だけを出して要素のクラスを読み込まないので、サーバー側でも使える。

#### React

`mono-kit/react` と `mono-kit/react/mk-<部品>` には React 向けの同じラッパーがあり、ブラウザでは `@lit/react` で作っている。

```tsx
import { MkTab, MkTabs } from "mono-kit/react";

<MkTabs label="Views" onChange={(event) => console.log(event.detail.index)}>
  <MkTab selected>One</MkTab>
  <MkTab>Two</MkTab>
</MkTabs>
```

`class` の代わりに `className` を受け取る。Hono と同じく、`browser` 条件では要素を登録するラッパーに、それ以外の条件ではタグと属性だけを出すサーバー用のラッパーになる。

#### lint（Vite+ の oxlint）

`mono-kit/oxlint` は oxlint のプラグインで、ルールは `mono-kit/valid-usage` の 1 つ。JSX の `mk-*` タグと、`mono-kit/hono`・`mono-kit/react` から import した `Mk*` ラッパーを部品と照らし合わせ、タグとラッパーの名前、属性の名前とリテラルの値、slot の名前、子のタグが親の中にあるかを調べる。`querySelector`、`querySelectorAll`、`createElement`、`addEventListener` に書いたタグとイベントも調べる。`vite.config.ts` の `lint` で登録して、ルールを有効にする。

```ts
lint: {
  jsPlugins: [{ name: "mono-kit", specifier: "mono-kit/oxlint" }],
  rules: { "mono-kit/valid-usage": "error" },
},
```

#### OGP 取得 API（サーバー）

`ogp-origin` を付けた `mk-link-card` は `<オリジン>/api/ogp?url=<href>` を読む。`mono-kit/ogp` はその API を `Request` から `Response` を返すハンドラー（Fetch API の形）として持つので、Worker でも、Hono などのフレームワークのルートでも答えられる。答え方はこのリポジトリの Worker の `/api/ogp` と同じ（[Worker と OGP 取得 API](#worker-と-ogp-取得-api) を参照）。

```ts
import { Hono } from "hono";
import { createOgpHandler } from "mono-kit/ogp";

const ogp = createOgpHandler({ allowedOrigins: "https://example.com" });
const app = new Hono();
app.on(["GET", "OPTIONS"], "/api/ogp", (c) => ogp(c.req.raw));
```

| オプション | 意味 |
| --- | --- |
| `allowedOrigins` | 結果をブラウザーから読めるページのオリジン（カンマ区切り）。完全一致（`https://example.com`）、サブドメインのワイルドカード（`https://*.example.com`。`example.com` 自体は含まない）、`*` が書ける。未設定なら `Access-Control-Allow-Origin` を付けない（同じオリジンのページは読める） |
| `assets` | リクエストと同じホストのページを読む先の `{ fetch(request) }`（Workers Assets の `ASSETS` バインディングなど）。未設定なら同じホストの URL は断る |

GET と HEAD には値を、OPTIONS には CORS のプリフライト（204、`Access-Control-Allow-Methods: GET,OPTIONS`）を、ほかのメソッドには 405（`Allow: GET, HEAD, OPTIONS`）を返す。HTML を読む cheerio は `mono-kit/ogp` にだけ同梱し、ほかの入口には入らない。

素の HTML のページは今まで通り `/cp/` を読み込む。

### Worker と OGP 取得 API

`apps/backend/dist-site/` は 1 つの Cloudflare Worker で出します（`apps/backend/wrangler.jsonc`）。`/cp/` を含む静的ファイルは Workers Assets が `_headers` のヘッダー付きで返し、`apps/backend/src/` の Hono アプリは `/api/*` だけに答えます。`/api/ogp` の GET と OPTIONS は `OGP_ALLOWED_ORIGINS` と `ASSETS` を渡した `mono-kit/ogp` の `createOgpHandler` に、ほかは静的ファイルに回します。

`/ogp` のサンプルページ（`apps/frontend/src/ogp.html` と `src/ogp/`。カタログとは別のページで、カタログと同じく `hono/jsx/dom` の JSX で書き、同じ Vite の設定が 2 つめの入口としてビルドします。パスはファイル名で決まります。`.claude/skills/mono-kit-page` を参照）は、同じサイトの API を呼んで結果を `mk-link-card` で表示します。

`GET /api/ogp?url=<URL>` はページを取得し、OGP・Twitter Card の値を `mk-link-card` に渡せる形の JSON で返します：`{ title, description, image, url, cardType, error }`（`image` と `url` は http(s) の絶対 URL か空）。部品は取得をしません。この結果から `mk-link-card` を組み立てる例はカタログの Link card にあります。

| 場合 | 返すもの |
| --- | --- |
| 成功 | 200、`Cache-Control: public, max-age=3600` |
| `url` がない | 400 `{ error }` |
| 取得してはいけない URL（下記） | 400 `{ status: "error", message: "url not allowed" }` |
| ページが取れない・HTML でない・タイトルがない | 502 `{ status: "error", message }` |

エラーは `Cache-Control: no-store` で返します。Workers Caching（`wrangler.jsonc` の `cache.enabled`）で成功した結果を 1 時間エッジに置き、`Origin` ごとに別に持ち、デプロイのたびに空から始まります。これを有効にすると、静的ファイルへのリクエストも Workers のリクエストとして課金されます。Worker は呼んだ人の代わりに取得するので、取得先とリダイレクト先（手で追い、最大 5 回）はすべて、http か https で、ユーザー名・パスワードを含まず、`localhost`・ドットのない名前・Worker 自身のホスト・ループバック・プライベート・リンクローカル・CGNAT・マルチキャスト・文書用・予約済みのアドレス（IPv4 と IPv6、IPv4 射影アドレスを含む）でないことを確かめます。取得は 8 秒で打ち切り、読むのは最大 1 MB です。

ほかのオリジンのブラウザーが結果を読めるのは、Worker の変数 `OGP_ALLOWED_ORIGINS`（カンマ区切り）に載ったオリジンだけです。完全一致（`https://example.com`）、サブドメインのワイルドカード（`https://*.example.com`。`example.com` 自体は含まない）、`*` が書けます。未設定なら同じオリジンのページだけが読めます。変数は Cloudflare のダッシュボードで Worker に設定し、`wrangler.jsonc` の `keep_vars` でデプロイ後も残します。CORS が制限するのはブラウザーだけで、サーバーからは上の制限の範囲で誰でも呼べます。

デプロイは Cloudflare の Workers Builds（Git 連携）で、ルートディレクトリは `apps/backend`、ビルドコマンドは `pnpm build`、デプロイコマンドは `npx wrangler deploy` です。アカウントは Cloudflare 側から渡り、リポジトリには持ちません。手元では `vp run build` のあと `vp run dev:backend`（wrangler dev）で同じサイトを出せ、`vp run test` で `fetch` を差し替えて OGP 取得 API を確かめます。`kit.yml` が pull request のたびにそのテストと `wrangler deploy --dry-run` を回します。

## URL で部品を開く

カタログはクエリパラメータを受け取り、`localStorage` に保存された値より優先します。

| パラメータ | 値 |
| --- | --- |
| `component` | 部品の id（`button`、`meter`、`switch` など） |
| 操作パネルの項目名 | その項目の値（`variant=primary`、`size=sm`、`value=58`）。指定しない項目は初期値になります |
| `theme` | `auto` / `light` / `dark` |
| `accent` | 7 組のプリセットのどれか（`cyan`、`teal` など） |
| `isolate` | `1` にすると、上のバー・一覧・操作パネル・マークアップ・トークンを隠してプレビューだけを出します |

例：カタログの URL のあとに `?component=button&variant=danger&theme=dark&accent=cyan&isolate=1`

## 見た目の差分テスト

`apps/frontend/tests/visual/` に、ビルドしたカタログを Playwright でスクリーンショットするテストがあります。テストはカタログをビルドし、`apps/frontend/dist/` を `vite preview`（ポート 4173）で開いて撮ります。撮る組み合わせは `tests/visual/cases.ts` に並べてあり、それぞれをライトとダーク、アクセント `cyan` で撮ります。基準画像は `tests/visual/__screenshots__/` にあります（どちらも `apps/frontend/` の下）。テストでは Google Fonts への要求に、版を固定した `@fontsource/noto-sans-jp` と `@fontsource/m-plus-1-code` のフォントを返すので（`tests/visual/fonts.ts`）、OS のフォントに左右されません。

同じフォルダの `choice-state.spec.ts` は、スクリプトがイベントなしで `checked` を書き換えても `mk-checkbox`・`mk-radio`・`mk-switch` の見た目が追従するかを確かめます。`button-state.spec.ts` は、アイコンだけの `mk-button` の読み上げ名と、loading の間に押しても何も起きないことを確かめます。`dialog.spec.ts`・`popover.spec.ts`・`dropdown.spec.ts` は、`mk-dialog`・`mk-popover`・`mk-dropdown` の開け閉め（Esc、閉じるボタンやトリガー、外側のクリック、フォーカスの戻り）と、メニューのキーボード操作を確かめます。`list.spec.ts` は、`mk-list` のキーボード操作と選択、カタログの Menu button がサイドパネル（ヘッダーの下の左、モーダルではない）を開け閉めし、部品を選ぶと閉じることを確かめます。`kit-examples.spec.ts` は、配布物の作例（部品ごとの最小例と画面パターン）を、ビルドした `packages/mono-kit/dist/` のファイルで表示し、存在するタグ・属性・値・slot だけを使っていて、エラーが出ないことを確かめます（スクリーンショットは撮りません。テスト用のサーバーは配布物もビルドします）。`shot: 'page'` を付けたケース（重ねて出す部品）は、プレビューの枠ではなく画面全体を撮ります。

- CI：`.github/workflows/visual.yml` が、pull request のたびに Playwright 公式の Docker イメージ（`mcr.microsoft.com/playwright`、`@playwright/test` と同じバージョン）の中でテストを回します。失敗すると差分のレポートを artifact `playwright-report` に出します。CI は比べるだけです。基準画像がない組み合わせや、基準画像と違う組み合わせがあると失敗します。CI が基準画像を撮ったりコミットしたりすることはありません。
- 手元で回す：`pnpm test:visual`。フォントと描画はマシンごとに違うので、同じイメージの中で回します（イメージに vp も pnpm も入っていないので、`packageManager` と同じ版を入れてから回します）。

```
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.1-noble sh -c "npm i -g pnpm@12.30.1 && pnpm install --frozen-lockfile && pnpm test:visual"
```

- 基準画像は、組み合わせを足したり変えたりした人が上のイメージの中で手元で撮り、同じ pull request でコミットします。
  - 組み合わせを足したとき：`pnpm test:visual --update-snapshots=missing` を回し（その組み合わせだけ撮るなら `-g <ケース名>` を付ける）、増えたファイルをコミットする
  - 見た目を意図して変えたとき：`pnpm test:visual --update-snapshots` を回し、変わったファイルをコミットする

`@playwright/test` を上げるときは、ワークフローと上のコマンドのイメージのタグも同じバージョンにします。pnpm を上げるときは、`packageManager` と上のコマンドの版を変えます。

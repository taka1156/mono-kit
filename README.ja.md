# mono-kit

[English](README.md)

汎用の UI 部品のセットです。「モノクロ＋アクセント 1 色」を土台にしています。

今のリポジトリにあるのは部品カタログのページ 1 枚（`src/index.html`）だけです。Storybook 風に部品を選び、種類や状態を切り替えて見た目を確かめられます。npm にはまだ公開していません。

## 方針

- 土台はモノクロで、アクセントは 1 色だけ。色で強調する部品はすべて同じ `--accent` を使います。
- ダーク・ライトの両方に対応します（`color-scheme` と `light-dark()`）。
- 部品は CSS 変数だけを参照し、自分では色を固定しません。
- 値を固定するのは使う側の自由です（`:root` に `--accent` を置く、`data-accent` のプリセットを 1 つ選ぶなど）。
- 状態色（`--ok` / `--warn` / `--ng`）はアクセントと別枠にして、状態の区別がつくようにしています。

## トークン（CSS 変数）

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

`<html>` の `data-accent` で 8 組から選びます（ダーク／ライト）。

| プリセット | ダーク | ライト |
| --- | --- | --- |
| `cyan` | `#00d4ff` | `#0077b6` |
| `mint` | `#3ddc97` | `#0f7a50` |
| `amber` | `#ffb454` | `#a15c00` |
| `lavender` | `#b392f0` | `#6f42c1` |
| `sky` | `#79c0ff` | `#0969da` |
| `coral` | `#ff7b72` | `#c0362c` |
| `pink` | `#ff79c6` | `#b5307a` |
| `lime` | `#c3e88d` | `#4d7a12` |

モードを固定したいときは `<html>` に `data-theme="light"` か `data-theme="dark"` を付けます。付けなければ OS の設定に従います。

## カタログにある部品

Button、Link、Heading、Text、Status pill、Tag、Callout、Panel、Tabs、Meter、Link card、Feed list、Nav、Loading、Theme toggle、Code block、Table、Input、Textarea、Select、Checkbox、Radio group、Switch。

部品のクラス（`c-btn`、`c-pill`、`c-meter` など）と CSS は、今は `src/index.html` の中にあります。

## カタログの開き方

- 手元で見る：`src/index.html` をブラウザで開くか、`npm run dev` で Vite の開発サーバーを立てます。
- ビルド：`npm run build` でカタログを `dist/` に出します。`npm run preview` で `dist/` を開けます。
- オンラインで見る：GitHub Actions のワークフロー `.github/workflows/pages.yml` が、`master` に `src/`・パッケージのファイル・Vite と UnoCSS の設定の変更が push されたとき（または手動実行したとき）に、ビルドして `dist/` を GitHub Pages に公開します。リポジトリの設定で Pages のソースを「GitHub Actions」にしておく必要があります。

カタログは Google Fonts から Noto Sans JP と JetBrains Mono を読み込みます。選んだモード・アクセント・操作パネルの値は `localStorage` に保存されます。ページの文章はサンプルです。

## URL で部品を開く

カタログはクエリパラメータを受け取り、`localStorage` に保存された値より優先します。

| パラメータ | 値 |
| --- | --- |
| `component` | 部品の id（`button`、`meter`、`switch` など） |
| 操作パネルの項目名 | その項目の値（`variant=primary`、`size=sm`、`value=58`）。指定しない項目は初期値になります |
| `theme` | `auto` / `light` / `dark` |
| `accent` | 8 組のプリセットのどれか（`cyan`、`mint` など） |
| `isolate` | `1` にすると、上のバー・一覧・操作パネル・マークアップ・トークンを隠してプレビューだけを出します |

例：`src/index.html?component=button&variant=danger&theme=dark&accent=cyan&isolate=1`

## 見た目の差分テスト

`tests/visual/` に、ビルドしたカタログを Playwright でスクリーンショットするテストがあります。テストは `npm run build` を回し、`dist/` を `vite preview`（ポート 4173）で開いて撮ります。撮る組み合わせは `tests/visual/cases.ts` に並べてあり、それぞれをライトとダーク、アクセント `cyan` で撮ります。基準画像は `tests/visual/__screenshots__/` にあります。テストでは Google Fonts の読み込みを止めているので、Web フォントではなくイメージに入っているフォントで撮ります。確かめるのは配置と色で、Web フォントの見た目は対象外です。

- CI：`.github/workflows/visual.yml` が、push と pull request のたびに Playwright 公式の Docker イメージ（`mcr.microsoft.com/playwright`、`@playwright/test` と同じバージョン）の中でテストを回します。失敗すると差分のレポートを artifact `playwright-report` に出します。
- 手元で回す：`npm run test:visual`。フォントと描画はマシンごとに違うので、同じイメージの中で回します。

```
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.1-noble sh -c "npm ci && npm run test:visual"
```

- 見た目を意図して変えたときの基準画像の更新は、次のどちらかです。
  - ワークフローを手動実行して `update` にチェックを入れ、artifact `visual-baselines` を `tests/visual/__screenshots__/` に展開してコミットする
  - 上のイメージの中で `npm run test:visual -- --update-snapshots` を回し、変わったファイルをコミットする

`@playwright/test` を上げるときは、ワークフローと上のコマンドのイメージのタグも同じバージョンにします。

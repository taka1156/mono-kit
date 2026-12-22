// Fixed Japanese text for the distribution docs, the UI-generation skill and the MCP tools.

export type Install = { css: string; js: string; html: string };

export const install = (base: string): Install => {
  const css = `${base}/tokens.css`;
  const js = `${base}/components.js`;
  return {
    css,
    js,
    html: `<link rel="stylesheet" href="${css}">\n<script type="module" src="${js}"></script>`,
  };
};

export const rules = [
  'head に tokens.css と components.js の 2 行を置く。components.js を読み込むだけで全部の mk-* 要素が登録される。1 ページで 2 回読み込まない',
  'html 要素に data-accent（アクセント色のプリセット名）を付ける。付けないなら --accent（または --ac-l と --ac-d）を自分で置く。どちらもないと --accent が決まらない。data-theme="light" / "dark" で表示モードを固定でき、付けなければ OS の設定に従う',
  'ページの背景と文字はページ側で付ける（例: body { background: var(--bg); color: var(--fg); font-family: var(--font); }）。tokens.css はトークンだけで body を整えない',
  '種類や状態は属性で、中身は子要素の slot="名前" で渡す。属性・値・slot・イベントは部品ごとの API にあるものだけを使う',
  'フォームの部品（mk-input・mk-textarea・mk-select・mk-checkbox・mk-radio・mk-switch）は、ネイティブの input・textarea・select と label を使う側が部品の子要素（light DOM）に書く。値の読み書き・検証・送信はそのネイティブ要素に対して行う',
  '見た目の調整は CSS 変数（トークン）の上書きと、部品が公開している ::part() だけで行う',
  '部品のイベントは mk-<起きたこと> の名前で、親へ伝わり Shadow DOM の外にも出る。中身は event.detail',
  'データの取得・送信・検証・並べ替え・絞り込み・状態管理・通知を出す消す判断・テーマの保存はアプリ側の処理。部品は見た目と、部品の中で完結する動き（開閉・キーボード操作など）だけを持つ',
  '部品はフォントを読み込まない。--font / --mono が指す書体（Noto Sans JP、JetBrains Mono）を使いたいときは使う側が読み込む。読み込まなければ system-ui と monospace になる',
];

export const prohibitions = [
  '部品の API にないタグ・属性・属性値・slot・イベント・メソッドを作らない。迷ったら get_context で確かめる',
  'Shadow DOM の内側を外部 CSS で触らない（mk-button button { … } のようなセレクタは効かず、効いても壊れる）。調整は CSS 変数と公開された ::part() だけ',
  '部品がある UI を素の button・input・table・dialog などで作り直さない。ただしフォーム部品や mk-table・mk-accordion・mk-nav が求めるネイティブ要素を子要素に置くのは正しい使い方',
  '部品に色や大きさを直書きしない。色を変えたいときはトークン（--accent など）を :root で上書きする',
  'アプリ側の処理を部品に期待しない（mk-table は並べ替えない、mk-toast は自分では消えない、mk-theme-toggle は自分の表示だけを切り替え、ページの data-theme は変えない）',
];

export const themeText = (accents: string[]) => [
  `アクセント色のプリセット（data-accent の値）: ${accents.join('・')}`,
  'ライト/ダークの色はトークンの中で light-dark() により切り替わる。html に data-theme="light" か "dark" を付けると固定、付けなければ OS の設定に従う',
  'ページ側の CSS でもトークンを使う: 余白は --space-1〜--space-6、角丸は --radius-sm / --radius-md / --radius-full、文字の大きさは --text-xs〜--text-lg、書体は --font / --mono',
  '色を固定したいときは :root（または data-accent を付けた要素）でトークンの値を上書きする。部品はトークンだけを読む',
];

export const tokenGroups: { label: string; match: RegExp }[] = [
  { label: '色', match: /^--(bg|surface|fg|fg-2|line|chip|ok|warn|ng|accent|on-accent|accent-soft|on-ng)$/ },
  { label: '余白', match: /^--space-/ },
  { label: '角丸', match: /^--radius/ },
  { label: '文字の大きさ', match: /^--text-/ },
  { label: '書体', match: /^--(font|mono)$/ },
];

export const skill = {
  name: 'mono-kit',
  description:
    '個人用Webアプリ、ツール、ダッシュボード、フォーム、一覧、設定画面のUIを作成・修正するときに使う。mono-kitのWeb Componentsを一覧から選び、正しいAPIと作例を取得して組み立てる。既存のデザインシステムが指定されている場合や、Canvas・ゲームなど通常のUI部品を使わない場合は使わない。',
  steps: [
    'UI を書き始める前に、MCP Tool `list_components` を呼んで部品の一覧を見る（画面の種類が分かれば pattern を付ける）',
    '画面に合う部品を自分で選ぶ',
    '選んだ部品の名前を渡して `get_context` を呼ぶ',
    'MCP ポータル経由でつなぐと Tool 名に接頭辞が付く（例: mono_kit_list_components）。名前が list_components・get_context で終わる mono-kit の Tool を使う',
    '返ってきた導入タグ・API・作例・禁止事項に従って生成する',
    '存在しないタグ・属性・属性値・イベントを発明しない',
    '素の button・input などで既存の部品を作り直さない。ただしフォーム部品が求めるネイティブ要素を light DOM（部品の子要素）に置くのは現行の正しい使い方',
    'MCP が使えないときは、このファイルの下の「部品の索引」から references/ のファイルを読むか、配布 URL の catalog.md と examples.md を読む',
  ],
};

/** For a consumer project's CLAUDE.md / AGENTS.md. */
export const agentsSnippet =
  '個人用Web UIを作成・修正するときは、まずmono-kitのMCP Toolで部品一覧を確認し、画面に合う部品を選んでから実装する。既存のデザインシステムが指定されている場合はそちらを優先する。';

export const tools = {
  list: {
    name: 'list_components',
    description:
      'UI生成の前に使う。個人用Webアプリ・ツールのダッシュボード、フォーム、一覧、設定画面のUIを作成・修正する前に呼ぶ。mono-kitで利用可能なWeb Components（UI部品）の索引と、画面に合う部品の選び方・全体ルール・導入タグの形を返す。ここから部品を選び、詳細は同じ mono-kit サーバーの get_context（MCP ポータル経由では接頭辞付き、例: mono_kit_get_context）で取る。既存のデザインシステムが指定されている場合や、Canvas・ゲームなど通常のUI部品を使わない場合は使わない。',
  },
  context: {
    name: 'get_context',
    description:
      'mono-kitのWeb Components（UI部品）でUIを生成するときに、選んだ部品の詳細を返す。導入タグ（components.js と tokens.css）、テーマとトークンの使い方、属性・property・イベント・slot・CSS part、最小の作例、禁止事項。pattern（dashboard・form・list・settings）を付けるとダッシュボード・フォーム・一覧・設定画面の完成形の作例も返す。存在しない部品名には近い候補を返す。',
  },
};

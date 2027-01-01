// Judgment information for each component, for AI agents that pick components to build a UI.
// Only what the code cannot say lives here: what a component is for, when to use it or not,
// how it differs from similar ones, a minimal example and pitfalls. Attributes, properties,
// events, slots and parts are read from the component code (scripts/kit/api.ts), and the
// distribution build fails if the tags here and the registered tags differ.
// Written in Japanese: the distributed docs are Japanese only.

export type Category =
  | "action"
  | "navigation"
  | "form"
  | "layout"
  | "content"
  | "data"
  | "feedback"
  | "overlay";

export const categories: Record<Category, string> = {
  action: "操作",
  navigation: "移動・切り替え",
  form: "フォーム",
  layout: "レイアウト",
  content: "本文・表示",
  data: "データ表示",
  feedback: "状態・通知",
  overlay: "重ねて出す",
};

export type ComponentMeta = {
  tag: `mk-${string}`;
  name: string;
  category: Category;
  purpose: string;
  useWhen: Array<string>;
  avoidWhen: Array<string>;
  alternatives?: Array<string>;
  /** Tags that only work inside this component (mk-tab inside mk-tabs). */
  children?: Array<{ tag: `mk-${string}`; purpose: string }>;
  /** The smallest correct markup (an HTML fragment for the page body). */
  example: string;
  notes?: Array<string>;
};

export const components: Array<ComponentMeta> = [
  {
    tag: "mk-button",
    name: "Button",
    category: "action",
    purpose: "クリックで操作を実行するボタン。",
    useWhen: [
      "保存・送信・追加・削除など、その場で何かを実行するとき",
      "mk-popover や mk-dropdown を開くトリガー",
    ],
    avoidWhen: [
      "別のページへ移動するだけのとき（mk-link か a 要素を使う）",
      "オン/オフの設定（mk-switch を使う）",
    ],
    alternatives: [
      "mk-link: 移動用",
      "mk-dropdown: 1 つのボタンから複数の操作を選ばせるとき",
      "mk-theme-toggle: ダーク/ライト切り替え専用",
    ],
    example: `<mk-button variant="primary">保存する</mk-button>
<mk-button variant="secondary">キャンセル</mk-button>`,
    notes: [
      "variant は primary（アクセントの塗り）・secondary・ghost・danger。1 つの画面で primary は主な操作 1 つにする",
      'アイコンは slot="icon" に svg を入れる。文字なしのアイコンだけのボタンにするときは label 属性に読み上げ用の名前を付ける',
      "loading の間は押しても click が外へ伝わらない。いつ loading にするかは使う側が決める",
      '中は type="button" の button なので、form の送信ボタンにはならない。送信は使う側が click で form.requestSubmit() を呼ぶ',
    ],
  },
  {
    tag: "mk-link",
    name: "Link",
    category: "navigation",
    purpose:
      "リンク。本文の中ではアクセント色の文字、アイコンだけのときは四角いアイコンのリンクになる。",
    useWhen: [
      "文章の中から別のページへ移動させるとき",
      'ほかのサービスのプロフィールなど、アイコンだけで移動させるとき（slot="icon" と label）',
    ],
    avoidWhen: [
      "操作の実行（mk-button を使う）",
      "リンク先の概要をカードで見せたいとき（mk-link-card を使う）",
      "分類のタグをリンクにするとき（mk-tag の中に a を書く）",
    ],
    alternatives: [
      "mk-link-card: タイトル・説明・ドメインをカードで見せるリンク",
      "mk-nav: サイト内のナビゲーション",
      "mk-tag: 中に a を書くとタグの形のリンクになる",
      "mk-button: アイコンだけのボタン（移動ではなく操作）",
    ],
    example: `<mk-text>詳しくは <mk-link href="https://example.com/">ヘルプ</mk-link> を見てください。</mk-text>
<mk-link href="https://example.com/" label="サンプルのサービス"><svg slot="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg></mk-link>`,
    notes: [
      "href・target・rel は中の a 要素にそのまま渡る",
      'アイコンは slot="icon" に svg を入れる。文字があれば文字の前に付き、文字がなければ 40px 四方のアイコンのリンクになる',
      "アイコンだけのときは label に読み上げ用の名前を付ける。カーソルを載せたときの説明にもなる。文字があるときの label は使われない",
    ],
  },
  {
    tag: "mk-heading",
    name: "Heading",
    category: "content",
    purpose:
      "light DOM に書いた見出し要素（h1〜h6）に、アクセントの装飾を付ける。",
    useWhen: ["ページや区画の見出し"],
    avoidWhen: ['mk-panel の見出し（slot="header" に書く）'],
    example: `<mk-heading variant="bar"><h2>月ごとの利用状況</h2></mk-heading>`,
    notes: [
      "見出し要素は使う側が書く。文字の大きさは見出し要素側（ページの CSS）で決める",
      "variant は plain（既定、装飾なし）・accent（文字がアクセント）・bar（左に線）・under（下に線）",
    ],
  },
  {
    tag: "mk-text",
    name: "Text",
    category: "content",
    purpose: "本文の段落。中の strong はアクセント色になる。",
    useWhen: ["説明文・本文の段落", 'tone="muted" で補足の文'],
    avoidWhen: ["注意書きとして目立たせたいとき（mk-callout を使う）"],
    example: `<mk-text>設定はこのブラウザの中だけに保存されます。<strong>別の端末には引き継がれません。</strong></mk-text>
<mk-text tone="muted">最終更新は 5 分前です。</mk-text>`,
  },
  {
    tag: "mk-pill",
    name: "Status pill",
    category: "feedback",
    purpose: "状態を色付きの小さなラベルで示す（正常・注意・異常など）。",
    useWhen: ["表の行やパネルの見出しで状態を示すとき"],
    avoidWhen: [
      "絞り込み用の分類（mk-tag を使う）",
      "文章で説明が要る注意（mk-callout を使う）",
    ],
    alternatives: ["mk-tag: 記事やデータの分類ラベル"],
    example: `<mk-pill level="ok">正常</mk-pill> <mk-pill level="warn">注意</mk-pill> <mk-pill level="danger">停止</mk-pill>`,
    notes: [
      "level は muted（既定、灰色）・ok・warn・danger・accent。ok・warn・danger は状態色で、アクセントとは別",
    ],
  },
  {
    tag: "mk-tag",
    name: "Tag",
    category: "content",
    purpose:
      '記事やデータに付ける分類のラベル。selected で選択中をアクセントで示す。中に a を書くとタグの形のリンクになる。slot="icon" で文字の前にアイコンを付けられる。',
    useWhen: [
      "分類を並べて見せるとき",
      'フィード項目の分類（mk-feed-item の slot="tags"）',
      "押すとその分類の一覧へ移動するタグ（中に a を書く）",
    ],
    avoidWhen: [
      "状態を示すとき（mk-pill を使う）",
      "文章の中のリンク（mk-link を使う）",
    ],
    alternatives: ["mk-link: 文字やアイコンのリンク", "mk-pill: 状態のラベル"],
    example: `<mk-tag selected>#design</mk-tag> <mk-tag>#release</mk-tag>
<mk-tag><a href="https://example.com/tags/design/">design</a></mk-tag> <mk-tag><a href="https://example.com/tags/web/" aria-current="page">web</a></mk-tag>
<mk-tag><img slot="icon" src="https://example.com/icons/web.svg" alt=""><a href="https://example.com/tags/web/">web</a></mk-tag>`,
    notes: [
      "mk-tag 自体はボタンではない。押して絞り込む動作が要るなら、使う側が button などで包んで処理を持つ",
      "リンクにするときは a を mk-tag の子要素（light DOM）に書く。見た目は今のタグのままで、hover とキーボードのフォーカスでアクセントになる",
      "リンクの a に aria-current を付けると、selected と同じく今の分類をアクセントで示す",
      "押せる範囲はタグの上下に広がり、高さ 36px 以上になる（タグの大きさと並びは変わらない）",
      'アイコンは slot="icon" に img か svg を入れる。文字の前に 20px 四方で付き、アイコンのあるタグは少し高くなる。飾りなら alt="" にする',
      "リンクにするときのアイコンは a の中ではなく、a と並べて mk-tag の子要素に書く。アイコンの上もリンクの範囲になり、タグ全体が 1 つのリンクのまま",
    ],
  },
  {
    tag: "mk-callout",
    name: "Callout",
    category: "feedback",
    purpose: "本文から区別した注意書き・補足の枠。",
    useWhen: [
      "読み飛ばされると困る注意",
      "フォームや一覧の上に出すエラーの説明",
    ],
    avoidWhen: [
      "一時的な通知（mk-toast を使う）",
      "状態の一語表示（mk-pill を使う）",
    ],
    alternatives: [
      "mk-toast: 操作の結果を一時的に知らせる",
      "mk-empty: 中身がまだないことを示す",
    ],
    example: `<mk-callout kind="warn"><span slot="title">保存されていません</span>ページを離れると、入力した内容は消えます。</mk-callout>`,
    notes: [
      "kind は point（既定、アクセント）・info・warn・danger。info 以外の 3 つは状態色",
    ],
  },
  {
    tag: "mk-panel",
    name: "Panel",
    category: "layout",
    purpose: "見出し付きの枠。ダッシュボードの区画や設定のまとまりに使う。",
    useWhen: [
      "関係する内容を見出し付きでまとめるとき",
      "ダッシュボードのカード",
    ],
    avoidWhen: ["開け閉めしたいまとまり（mk-accordion を使う）"],
    example: `<mk-panel>
  <span slot="header">ストレージ</span>
  <mk-pill slot="header" level="ok">正常</mk-pill>
  <mk-meter value="3.2" max="10" unit="GB">使用量</mk-meter>
</mk-panel>`,
    notes: [
      'slot="header" には複数の要素を入れられる（見出しの文字と mk-pill など）',
      "variant は plain（既定）か accent（見出しの上にアクセントの線）",
    ],
  },
  {
    tag: "mk-tabs",
    name: "Tabs",
    category: "navigation",
    purpose: "同じ場所に出す内容を切り替えるタブ。",
    useWhen: ["1 つの画面の中で表示を切り替えるとき（期間、種類など）"],
    avoidWhen: [
      "別のページへの移動（mk-nav を使う）",
      "2 択の設定値（mk-radio-group や mk-switch を使う）",
    ],
    alternatives: ["mk-nav: ページ間の移動"],
    children: [
      {
        tag: "mk-tab",
        purpose: "タブ 1 つ。selected で選択中、disabled で無効",
      },
    ],
    example: `<mk-tabs label="表示する期間">
  <mk-tab selected>今日</mk-tab>
  <mk-tab>今週</mk-tab>
  <mk-tab>今月</mk-tab>
</mk-tabs>`,
    notes: [
      "タブを押すか矢印キー・Home・End で選ぶと mk-change が出る（detail.index と detail.tab）。中身の出し分けは使う側が mk-change で行う",
      "variant は line（既定、選択中に下線）か pill（選択中をアクセントで塗る）",
      "frame は boxed（既定、枠付き）か none（枠なし）。ほかの面の上に置くときは none にして、枠の中に枠を重ねない",
      "label はタブの並びの読み上げ用の名前",
    ],
  },
  {
    tag: "mk-meter",
    name: "Meter",
    category: "data",
    purpose: "上限に対する使用量のバー。",
    useWhen: ["容量・回数・時間などの使用量を上限と一緒に見せるとき"],
    avoidWhen: ["処理の進み具合のように終わりのない待ち（mk-loading を使う）"],
    example: `<mk-meter value="42" max="60" unit="h">今月の使用時間<span slot="legend">バーは上限に対する割合</span></mk-meter>`,
    notes: [
      "tone は auto（既定、80% 以上で warn、95% 以上で danger の色）か accent（常にアクセント）",
      '数値の表示は「value / max + unit」。slot="legend" にバーの読み方の説明を書く',
    ],
  },
  {
    tag: "mk-seek",
    name: "Seek bar",
    category: "navigation",
    purpose:
      "動画のシークバーのような位置のバー。押すかドラッグして、範囲の中の好きな位置へ飛ぶ。",
    useWhen: [
      "スライドのページや動画の時間など、順に並んだ位置の中を行き来させるとき",
    ],
    avoidWhen: [
      "使用量や進み具合を見せるだけで動かさないとき（mk-meter を使う）",
      "数個の中から選ぶとき（mk-tabs や mk-radio-group を使う）",
    ],
    alternatives: ["mk-meter: 動かさない、上限に対する量のバー"],
    example: `<mk-seek value="3" min="1" max="7" label="スライドの位置"></mk-seek>
<script type="module">
  document.querySelector('mk-seek').addEventListener('mk-input', (e) => {
    showSlide(e.detail.value);
  });
</script>`,
    notes: [
      "刻みは 1。動かしている間は値が変わるたびに mk-input、手を離したとき（キーなら押すたび）に mk-change を出す（どちらも detail.value）",
      "値が指す先（ページ・時間）を出し分けるのは使う側。ほかの操作で位置が変わったら value を入れ直す",
      'label は読み上げ用の名前。既定値は英語の "Position" なので、日本語の画面では付ける',
    ],
  },
  {
    tag: "mk-link-card",
    name: "Link card",
    category: "content",
    purpose: "リンク先のタイトル・説明・ドメインを OGP 風のカードで見せる。",
    useWhen: ["外部ページや記事への誘導を目立たせたいとき"],
    avoidWhen: [
      "文章の中のリンク（mk-link を使う）",
      "多数の記事の一覧（mk-feed を使う）",
    ],
    example: `<mk-link-card href="https://example.com/">
  <img slot="image" src="https://example.com/ogp.png" alt="">
  サンプル記事のタイトル
  <span slot="description">リンク先ページの説明文が入ります。</span>
  <span slot="url">example.com</span>
</mk-link-card>
<mk-link-card href="https://example.com/article" layout="auto" ogp-origin="https://example.com">https://example.com/article</mk-link-card>`,
    notes: [
      "layout は row（既定、画像が左）、vert（画像が上）、auto（大小を部品が決める）",
      "auto は card-type が summary_large_image か、画像が幅 300px 以上で横長（幅が高さの 1.2 倍以上）なら vert の大きいカード、それ以外は row の小さいカード。画像がなければ小さいカード",
      "card-type には twitter:card の値をそのまま渡す。画像の大きさは img の width / height 属性（og:image:width / og:image:height を渡す）があればそれ、なければ読み込んだ画像の実寸で決める。属性があれば読み込みを待たずに決まり、表示が後から変わらない",
      "画像は枠いっぱいに引き伸ばす（fill）。大きいカード（vert と auto の大）の枠は 16:9、小さいカードの枠は 96px 四方で内側に 10px の余白。枠に背景色はない",
      'ogp-origin がなければ部品は画像も OGP も読み込まない。slot="image" の img と OGP の値は使う側が置く',
      "ogp-origin に、mono-kit/ogp の createOgpHandler を /api/ogp につないだサーバー（mono-kit の Worker もこれを使う）のオリジンだけを渡すと、部品が <オリジン>/api/ogp?url=<href> から OGP を読み、画像・タイトル・説明・ドメインを自分の中に入れる。パスは部品が足す",
      "ogp-origin で読んでいる間はタイトルと説明が骨組み（スケルトン）になり、中の a に aria-busy が付く。読めなければ中に書いた内容がそのまま残る（何も書いていなければ URL とドメインのカードになる）。中には URL だけを書いておくとよい",
      "ogp-origin で読んだ値は文字として入れ、HTML としては解釈しない。画像は http(s) の URL だけ使う。同じページで同じサーバーと URL の組は 1 回だけ問い合わせる",
      "ogp-origin のサーバーが別のオリジンのときは、そのサーバーの createOgpHandler の allowedOrigins（mono-kit の Worker では OGP_ALLOWED_ORIGINS）に使う側のページのオリジンを入れる",
      'slot="image" に何もなければ画像の枠を出さない（スマホ幅でも空の帯が出ない）',
      "カードはブロックの箱を持つ。続けて並べると間が var(--space-4) 空き、mk-prose の中では mk-prose の間隔になる",
    ],
  },
  {
    tag: "mk-feed",
    name: "Feed list",
    category: "data",
    purpose: "記事やお知らせを新しい順などで並べる一覧。",
    useWhen: ["タイトル・出典・日付・タグを持つ項目の一覧"],
    avoidWhen: ["列ごとに比べたいデータ（mk-table を使う）"],
    alternatives: ["mk-table: 列を持つデータの一覧"],
    children: [
      {
        tag: "mk-feed-item",
        purpose:
          '一覧の 1 項目。href でリンク、slot="source" / "date" / "tags"',
      },
    ],
    example: `<mk-feed>
  <mk-feed-item href="https://example.com/a">新しいバージョンを公開しました<span slot="source">お知らせ</span><time slot="date">2026-01-10</time><mk-tag slot="tags">#release</mk-tag></mk-feed-item>
  <mk-feed-item href="https://example.com/b">メンテナンスの予定<span slot="source">お知らせ</span><time slot="date">2026-01-05</time></mk-feed-item>
  <mk-empty slot="empty"><span slot="title">まだお知らせがありません</span></mk-empty>
</mk-feed>`,
    notes: [
      'slot="empty" の中身（mk-empty など）は mk-feed-item が 1 つもないときだけ出る',
    ],
  },
  {
    tag: "mk-nav",
    name: "Nav",
    category: "navigation",
    purpose:
      "サイト内のナビゲーション。中に a 要素を並べ、今のページを aria-current でアクセントにする。",
    useWhen: ["ページ上部やサイドのメニュー"],
    avoidWhen: ["同じページ内の表示切り替え（mk-tabs を使う）"],
    example: `<mk-nav>
  <a href="/" aria-current="page">ホーム</a>
  <a href="/reports">レポート</a>
  <a href="/settings">設定</a>
</mk-nav>`,
    notes: [
      "direction は row（既定、横並び）か vertical（縦並び、サイドバー）",
      "a 要素は使う側が light DOM に書く",
      "variant は line（既定、今のページに下線）か pill（今のページをアクセントで塗る）",
      "frame は boxed（既定、枠付き）か none（枠なし）。mk-app-bar やドロワー（mk-dialog）の中など、ほかの面の上に置くときは none にして、枠の中に枠を重ねない",
    ],
  },
  {
    tag: "mk-menu-button",
    name: "Menu button",
    category: "navigation",
    purpose:
      "三本線（ハンバーガー）のアイコンのボタン。メニューやサイドのドロワーを開くトリガー。",
    useWhen: [
      '狭い画面や、いつも出しておかなくてよいナビゲーションを、ドロワー（mk-dialog の placement="start" / "end"）やメニューにしまうとき',
    ],
    avoidWhen: [
      "その場で何かを実行するボタン（mk-button を使う）",
      "操作の一覧をボタンの横に出すとき（mk-dropdown を使う）",
    ],
    alternatives: [
      "mk-button: 文字のあるボタンや、ほかのアイコンのボタン",
      "mk-dropdown: ボタンから開く操作のメニュー",
    ],
    example: `<mk-menu-button id="menu-button" label="メニュー"></mk-menu-button>
<mk-dialog id="menu" placement="start" size="sm" close-label="閉じる">
  <span slot="header">メニュー</span>
  <mk-nav direction="vertical" frame="none">
    <a href="/" aria-current="page">ホーム</a>
    <a href="/settings">設定</a>
  </mk-nav>
</mk-dialog>
<script type="module">
  const button = document.getElementById('menu-button');
  const menu = document.getElementById('menu');
  button.addEventListener('click', () => { menu.show(); button.expanded = true; });
  menu.addEventListener('mk-close', () => { button.expanded = false; });
</script>`,
    notes: [
      "押したときはふつうの click が出るだけ。メニューやドロワーを開くのは使う側が click で行う",
      "開いている間は expanded を付ける。読み上げで開いていることが伝わり、アイコンが × になる。閉じたら外す",
      'label は読み上げ用の名前。既定値が英語の "Menu" なので、日本語の画面では付ける',
      'ドロワーはボタンのある側から出す。画面の右端にあるボタン（mk-app-bar の slot="menu" など）なら placement="end"、左端なら placement="start"',
      'ドロワーの中の mk-nav は frame="none" にして、ドロワーの面の中に枠を重ねない',
    ],
  },
  {
    tag: "mk-app-bar",
    name: "App bar",
    category: "navigation",
    purpose:
      "サイトの一番上のヘッダー。サイト名・ナビ・操作を 1 行に並べ、狭いとナビをメニューのボタンにしまう。",
    useWhen: [
      "サイトやアプリの全ページの上に、サイト名とナビゲーションを出すとき",
    ],
    avoidWhen: [
      "ページの中の区画の見出し（mk-heading や mk-panel を使う）",
      "同じページ内の表示切り替え（mk-tabs を使う）",
    ],
    alternatives: [
      "mk-nav: ヘッダーの中に置くナビゲーションそのもの",
      "mk-menu-button: 狭い画面でナビの代わりに出すボタン",
    ],
    example: `<mk-app-bar sticky collapse="720">
  <a slot="brand" href="https://example.com/">サンプルのサイト</a>
  <mk-nav frame="none">
    <a href="https://example.com/" aria-current="page">ホーム</a>
    <a href="https://example.com/about">概要</a>
  </mk-nav>
  <mk-theme-toggle slot="actions" label="表示モードを切り替える"></mk-theme-toggle>
  <mk-menu-button slot="menu" id="menu-button" label="メニュー"></mk-menu-button>
</mk-app-bar>`,
    notes: [
      'slot="brand" にサイト名やロゴ（a 要素など）、既定の slot に mk-nav（frame="none" にして、ヘッダーの中に枠を重ねない）、slot="actions" に mk-theme-toggle などの操作、slot="menu" に mk-menu-button を入れる',
      'ヘッダーの幅が collapse（px、既定 720）より狭いと、既定の slot（ナビ）を隠して slot="menu" を出す。メニューのボタンは右端に出るので、ドロワーは右から（mk-dialog の placement="end"）開く。開くのは使う側',
      "sticky を付けると画面の上に貼り付く。中身の左右の余白は ::part(bar) で変えられる",
    ],
  },
  {
    tag: "mk-toc",
    name: "Table of contents",
    category: "navigation",
    purpose:
      "記事の見出しへ飛ぶ目次。今読んでいる見出しのリンクをアクセントで示す。",
    useWhen: [
      "長い記事や説明のページで、見出しの一覧から読みたい所へ飛ばすとき",
    ],
    avoidWhen: [
      "ページ間の移動（mk-nav を使う）",
      "同じ場所に出す内容の切り替え（mk-tabs を使う）",
    ],
    alternatives: [
      "mk-nav: サイト内のページ間の移動",
      "mk-list: 同じページの中で表示を切り替える",
    ],
    example: `<mk-toc label="目次" offset="72">
  <a href="#intro">はじめに</a>
  <a href="#setup" data-level="3">準備</a>
  <a href="#summary">まとめ</a>
</mk-toc>`,
    notes: [
      'a は使う側が light DOM に書き、href に見出しの id を #付きで書く。data-level="3" で一段下げる',
      'スクロールに合わせて、画面の上から offset（px）の線を過ぎた最後の見出しのリンクに aria-current="location" を付け、変わるたびに（最初に決まったときも）mk-change（detail.href）を出す。上に固定したヘッダーがあるときは offset にその高さを書く',
      '横に置くか、狭い画面で mk-dialog の placement="bottom" に入れるかは使う側が決める。label は目次の読み上げ用の名前（既定値が英語の "Contents" なので、日本語の画面では付ける）',
    ],
  },
  {
    tag: "mk-list",
    name: "List",
    category: "navigation",
    purpose:
      "縦に並んだ項目から 1 つを選ぶリスト。選んだ項目をアクセントにする。",
    useWhen: [
      "ドロワーやサイドの列で、同じページの中の表示や対象を切り替えるとき（項目が多くて mk-tabs に並ばないとき）",
    ],
    avoidWhen: [
      "別のページへの移動（mk-nav を使う）",
      "フォームの値を選ぶとき（mk-select や mk-radio-group を使う）",
      "数個の表示切り替え（mk-tabs を使う）",
    ],
    alternatives: [
      "mk-nav: ページ間の移動（a 要素）",
      "mk-tabs: 横に並ぶ少数の切り替え",
      "mk-select: フォームの値",
    ],
    children: [
      {
        tag: "mk-list-item",
        purpose: "項目 1 つ。value で識別、selected で選択中、disabled で無効",
      },
    ],
    example: `<mk-list label="表示する項目">
  <mk-list-item value="summary" selected>概要</mk-list-item>
  <mk-list-item value="members">メンバー</mk-list-item>
  <mk-list-item value="history">履歴</mk-list-item>
  <mk-list-item value="archive" disabled>アーカイブ</mk-list-item>
</mk-list>`,
    notes: [
      "項目を押すか Enter・Space で選ぶと、リストがその項目に selected を移して mk-change が出る（detail.index・detail.value・detail.item）。中身の出し分けは使う側が mk-change で行う",
      "矢印キー（上下）・Home・End はフォーカスを動かすだけで、選ぶのは Enter・Space。ドロワーの中で選んだら閉じる、という使い方ができる",
      "label はリストの読み上げ用の名前",
    ],
  },
  {
    tag: "mk-loading",
    name: "Loading",
    category: "feedback",
    purpose: "読み込み中の表示（スピナー・ドット・スケルトン）。",
    useWhen: ["データの取得や処理を待っている間"],
    avoidWhen: [
      "進み具合が数値で分かるとき（mk-meter を使う）",
      "ボタンを押した後の待ち（mk-button の loading を使う）",
    ],
    example: `<mk-loading kind="spinner" label="読み込み中"></mk-loading>
<mk-loading kind="skeleton"></mk-loading>`,
    notes: [
      'label は読み上げ用の名前。既定値が英語の "Loading" なので、日本語の画面では付ける',
      "skeleton は一覧や本文の形の仮表示で、読み上げられない。いつ出していつ消すかは使う側が決める",
      "size はスピナーの大きさ（px の数値）",
    ],
  },
  {
    tag: "mk-theme-toggle",
    name: "Theme toggle",
    category: "action",
    purpose:
      "ダーク/ライトを切り替えるボタン。theme の値に合わせて太陽か月のアイコンを出す。",
    useWhen: ["利用者が表示モードを切り替えられるようにするとき"],
    avoidWhen: ["その他の切り替え（mk-switch を使う）"],
    example: `<mk-theme-toggle theme="light" label="表示モードを切り替える"></mk-theme-toggle>
<script type="module">
  document.querySelector('mk-theme-toggle').addEventListener('mk-change', (e) => {
    document.documentElement.dataset.theme = e.detail.theme;
  });
</script>`,
    notes: [
      "押すと自分の theme を切り替えて mk-change（detail.theme は新しい値）を出す。ページの表示モード（html 要素の data-theme）を切り替えるのは使う側",
      "最初の theme はページの今の表示モードに合わせて使う側が付ける。選んだモードを保存するかどうかも使う側が決める",
      'label の既定値は英語の "Toggle dark mode" なので、日本語の画面では付ける',
    ],
  },
  {
    tag: "mk-accent-picker",
    name: "Accent picker",
    category: "form",
    purpose:
      "アクセント色のプリセットを色見本の丸から 1 つ選ぶ。設定ページでアクセントを切り替えさせるときに使う。",
    useWhen: ["利用者がサイトのアクセント色を選べるようにするとき"],
    avoidWhen: [
      "プリセット以外の色を選ばせるとき（tokens.css の data-accent にない色は出せない）",
      "色ではない選択肢（mk-tabs や mk-radio-group を使う）",
    ],
    children: [
      {
        tag: "mk-accent",
        purpose:
          "色見本 1 つ。value にプリセット名、中の文字が読み上げ用の名前。selected で選択中",
      },
    ],
    example: `<mk-accent-picker label="アクセント色">
  <mk-accent value="teal">ティール</mk-accent>
  <mk-accent value="cyan" selected>シアン</mk-accent>
  <mk-accent value="pink">ピンク</mk-accent>
</mk-accent-picker>
<script type="module">
  document.querySelector('mk-accent-picker').addEventListener('mk-change', (e) => {
    document.documentElement.dataset.accent = e.detail.value;
  });
</script>`,
    notes: [
      "色見本を押すか左右の矢印キー・Home・End で選ぶと mk-change（detail.index・detail.value・detail.item）を出す。ページのアクセント（html 要素の data-accent）を切り替えるのは使う側",
      "最初の selected はページの今のアクセントに合わせて使う側が付ける。選んだ色を保存するかどうかも使う側が決める",
      "色見本の色は mk-accent が自分の data-accent に value を入れて tokens.css から取る（左上がダーク、右下がライトの色）。value はプリセット名（teal・cyan・sky・indigo・lavender・orchid・pink）にする",
      'size="sm" で色見本を小さくする（丸 22px、押せる範囲は幅 26px・高さ 36px）。スマホのヘッダーのような狭い場所で 7 色を 1 行に並べるときに使う。いつ付けるかは使う側が決める',
    ],
  },
  {
    tag: "mk-code",
    name: "Code block",
    category: "content",
    purpose: "コードを等幅で見せる枠。トークンを span で包むと色が付く。",
    useWhen: ["コマンドや設定、コード片を見せるとき"],
    avoidWhen: ["文中の短いコード（code 要素で足りる）"],
    example: `<mk-code><span slot="header">example.sh</span><span class="k">echo</span> <span class="s">"hello"</span> <span class="m"># 挨拶を出す</span></mk-code>`,
    notes: [
      'class="k" はキーワード（アクセント）、class="s" は文字列（本文の色と灰色の中間）、class="m" はコメント（灰色）',
      "中身は pre の中に入るので、改行と空白はそのまま出る。HTML として解釈される文字（< や &）はエスケープする",
      'slot="header" にファイル名やコピー用のボタンを置ける。コピーの処理は使う側が持つ',
      "色は部品に置いた CSS 変数 --code-foreground・--code-background・--code-token-*（keyword・string・comment など）で決まる。変数の名前は Shiki の CSS 変数テーマと同じ",
      "Shiki で色を付けるときは、使う側が createCssVariablesTheme({ variablePrefix: '--code-' }) のテーマで codeToHtml(code, { structure: 'inline' }) を呼び、出てきた span をそのまま中に入れる（pre は付けない）。部品は Shiki を含まない",
    ],
  },
  {
    tag: "mk-field",
    name: "Field",
    category: "form",
    purpose:
      "フォームの 1 項目の並び（ラベル・入力欄・補足・エラー）を整える。",
    useWhen: ["mk-input・mk-textarea・mk-select にラベルや補足を付けるとき"],
    avoidWhen: [
      "チェックボックス・ラジオ・スイッチ（それぞれの部品の中に label を書く）",
    ],
    example: `<mk-field required>
  <label for="email">メールアドレス</label>
  <mk-input><input id="email" type="email" name="email" required></mk-input>
  <span slot="hint">確認のメールが届きます</span>
</mk-field>`,
    notes: [
      "label と入力欄は使う側が light DOM に書き、for と id で結ぶ",
      'エラーは slot="error" に文を入れ、入力欄に aria-invalid="true" を付ける。いつエラーにするか（検証）は使う側が持つ',
      "required は必須の印を描くだけ。入力欄にも required を付ける",
    ],
  },
  {
    tag: "mk-input",
    name: "Input",
    category: "form",
    purpose:
      "light DOM に書いたネイティブの input（1 行の入力欄）に見た目を付ける。",
    useWhen: ["1 行のテキスト・数値・メールなどの入力"],
    avoidWhen: [
      "複数行（mk-textarea）",
      "決まった選択肢から選ぶ（mk-select や mk-radio-group）",
      "チェックボックス（mk-checkbox）",
    ],
    example: `<mk-field>
  <label for="name">名前</label>
  <mk-input><input id="name" type="text" name="name"></mk-input>
</mk-field>`,
    notes: [
      "input は使う側が書くので、そのままフォームに参加する。value の読み書きや検証は input に対して行う",
      'aria-invalid="true" でエラーの枠、disabled で無効の見た目',
    ],
  },
  {
    tag: "mk-textarea",
    name: "Textarea",
    category: "form",
    purpose:
      "light DOM に書いたネイティブの textarea（複数行の入力欄）に見た目を付ける。",
    useWhen: ["メモ・説明など複数行の入力"],
    avoidWhen: ["1 行の入力（mk-input）"],
    example: `<mk-field>
  <label for="memo">メモ</label>
  <mk-textarea><textarea id="memo" name="memo"></textarea></mk-textarea>
  <span slot="hint">500 文字まで</span>
</mk-field>`,
    notes: ['aria-invalid="true" でエラーの枠、disabled で無効の見た目'],
  },
  {
    tag: "mk-select",
    name: "Select",
    category: "form",
    purpose:
      "light DOM に書いたネイティブの select（選択肢から 1 つ選ぶ欄）に見た目を付ける。",
    useWhen: ["選択肢が多い（5 つ以上など）か、画面の場所を取りたくないとき"],
    avoidWhen: [
      "選択肢が少なく全部見せたいとき（mk-radio-group）",
      "操作のメニュー（mk-dropdown）",
    ],
    alternatives: [
      "mk-radio-group: 選択肢を全部並べて見せる",
      "mk-dropdown: 値ではなく操作を選ぶメニュー",
    ],
    example: `<mk-field>
  <label for="sort">並び順</label>
  <mk-select><select id="sort" name="sort"><option>新しい順</option><option>古い順</option></select></mk-select>
</mk-field>`,
    notes: ['aria-invalid="true" でエラーの枠、disabled で無効の見た目'],
  },
  {
    tag: "mk-checkbox",
    name: "Checkbox",
    category: "form",
    purpose:
      "ネイティブの checkbox に見た目を付ける。オンの状態をアクセントの塗りで示す。",
    useWhen: [
      "送信時にまとめて反映するオン/オフ",
      "複数の項目から当てはまるものを選ぶとき",
    ],
    avoidWhen: [
      "押した瞬間に反映される設定（mk-switch）",
      "1 つだけ選ぶ（mk-radio-group）",
    ],
    alternatives: [
      "mk-switch: すぐ反映される設定",
      "mk-radio-group: 1 つだけ選ぶ",
    ],
    example: `<mk-checkbox><input type="checkbox" id="notify" name="notify"><label for="notify">通知を受け取る</label></mk-checkbox>`,
    notes: [
      "input と label は使う側が light DOM に書く。checked・disabled は input に付ける",
      "一部だけ選ばれた状態は、スクリプトで input.indeterminate = true にすると横線になる（属性はない）",
      "スクリプトで input.checked を書き換えても見た目は追従する",
    ],
  },
  {
    tag: "mk-radio-group",
    name: "Radio group",
    category: "form",
    purpose: "複数の選択肢から 1 つを選ぶラジオボタンの組。",
    useWhen: ["2〜5 個程度の選択肢を全部見せて 1 つ選ばせるとき"],
    avoidWhen: [
      "選択肢が多いとき（mk-select）",
      "複数選べるとき（mk-checkbox）",
    ],
    children: [
      {
        tag: "mk-radio",
        purpose: "選択肢 1 つ。中にネイティブの radio と label を書く",
      },
    ],
    example: `<mk-radio-group>
  <span slot="legend">表示する件数</span>
  <mk-radio><input type="radio" name="size" id="size-10" value="10" checked><label for="size-10">10 件</label></mk-radio>
  <mk-radio><input type="radio" name="size" id="size-50" value="50"><label for="size-50">50 件</label></mk-radio>
</mk-radio-group>`,
    notes: [
      "同じ組の input には同じ name を付ける",
      "direction は column（既定、縦並び）か row（横並び）",
      "組ごと無効にするには、各 input に disabled を付ける",
    ],
  },
  {
    tag: "mk-switch",
    name: "Switch",
    category: "form",
    purpose: "押した瞬間に反映される設定のオン/オフ。",
    useWhen: ["設定画面で、保存ボタンなしにすぐ効く切り替え"],
    avoidWhen: ["送信ボタンでまとめて反映するフォームの項目（mk-checkbox）"],
    example: `<mk-switch><input type="checkbox" role="switch" id="autosave" name="autosave" checked><label for="autosave">自動で保存する</label></mk-switch>`,
    notes: [
      'input には type="checkbox" と role="switch" を付ける',
      "反映の処理は使う側が input の change で行う",
    ],
  },
  {
    tag: "mk-table",
    name: "Table",
    category: "data",
    purpose: "light DOM に書いたネイティブの table に見た目を付ける。",
    useWhen: ["列を持つデータを行ごとに比べて見せるとき"],
    avoidWhen: ["タイトルと日付だけのような一覧（mk-feed）"],
    alternatives: ["mk-feed: 記事やお知らせの一覧"],
    example: `<mk-table>
  <table>
    <thead><tr><th aria-sort="ascending">名前</th><th data-num>件数</th><th>状態</th><th data-actions>操作</th></tr></thead>
    <tbody>
      <tr><td>項目 A</td><td data-num>1,204</td><td><mk-pill level="ok">正常</mk-pill></td><td data-actions><mk-button size="sm" variant="secondary">編集</mk-button></td></tr>
    </tbody>
  </table>
</mk-table>`,
    notes: [
      'th に aria-sort="ascending" / "descending" で並び順の矢印。並べ替えの処理は使う側が持つ',
      "数値の列は th と td に data-num で右寄せ。最後のセルに data-actions で行の操作ボタンを右端に並べる",
      "空のときは、全部の列にまたがるセル（colspan）1 つに mk-empty を入れる",
      "variant は plain（既定）か striped（1 行おきに色を付ける）。絞り込み・ページ送りは使う側が持つ",
    ],
  },
  {
    tag: "mk-dialog",
    name: "Dialog",
    category: "overlay",
    purpose:
      "ネイティブの dialog を使うモーダル。placement で横から出るドロワーや下からのシートにもなる。",
    useWhen: [
      "確認・編集など、他の操作を止めて答えてもらうとき",
      "start / end でサイドのドロワー、bottom で下からのシート",
    ],
    avoidWhen: [
      "操作の結果を知らせるだけ（mk-toast）",
      "ボタンの横の短い説明（mk-popover）",
    ],
    alternatives: [
      "mk-popover: 操作を止めない小さな枠",
      "mk-toast: 一時的な通知",
    ],
    example: `<mk-button id="open-dialog" variant="secondary">設定を変える</mk-button>
<mk-dialog id="edit-dialog" close-label="閉じる">
  <span slot="header">変更を保存しますか</span>
  <mk-text>保存しないで閉じると、入力した内容は消えます。</mk-text>
  <mk-button slot="footer" variant="secondary" data-close>キャンセル</mk-button>
  <mk-button slot="footer" data-close>保存する</mk-button>
</mk-dialog>
<script type="module">
  const dialog = document.getElementById('edit-dialog');
  document.getElementById('open-dialog').addEventListener('click', () => dialog.show());
  dialog.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) dialog.close(); });
</script>`,
    notes: [
      "open 属性か show() で開き、close() で閉じる。Esc と閉じるボタンでも閉じ、背景のクリックでは閉じない",
      "閉じると mk-close（detail.reason は escape / button / method）。保存などの処理は使う側が持つ",
      'close-label は閉じるボタンの読み上げ名。既定値が英語の "Close" なので、日本語の画面では付ける',
      "size は sm・md・lg、placement は center・start・end・bottom",
    ],
  },
  {
    tag: "mk-popover",
    name: "Popover",
    category: "overlay",
    purpose: "トリガーのボタンの横に出す小さな枠（ネイティブの popover）。",
    useWhen: ["項目の補足説明や、ちょっとした設定をボタンの横に出すとき"],
    avoidWhen: [
      "操作の一覧（mk-dropdown）",
      "他の操作を止めて答えてもらうとき（mk-dialog）",
    ],
    alternatives: ["mk-dropdown: メニュー", "mk-dialog: モーダル"],
    example: `<mk-popover placement="bottom">
  <mk-button slot="trigger" variant="secondary">詳しく</mk-button>
  <mk-text>数値は毎日 0 時に更新されます。</mk-text>
</mk-popover>`,
    notes: [
      'トリガーのボタンを slot="trigger" に入れる。押すと開閉し、Esc と外側のクリックで閉じる',
      "開閉のたびに mk-toggle（detail.open）",
      "placement は bottom・bottom-end（トリガーの右端に揃えて下）・top・top-end（トリガーの右端に揃えて上）・left・right。画面の端に当たったときの位置の調整はしない",
    ],
  },
  {
    tag: "mk-dropdown",
    name: "Dropdown menu",
    category: "overlay",
    purpose: "ボタンから開く操作のメニュー。",
    useWhen: [
      "行やカードに対する複数の操作（編集・複製・削除など）を 1 つのボタンにまとめるとき",
    ],
    avoidWhen: [
      "フォームの値を選ぶ（mk-select）",
      "操作が 1〜2 個だけ（mk-button を並べる）",
    ],
    alternatives: [
      "mk-select: フォームの値を選ぶ",
      "mk-popover: メニューではない内容を出す",
    ],
    children: [
      {
        tag: "mk-menu-item",
        purpose:
          "メニューの 1 項目。value で識別、disabled で無効、danger で ng 色",
      },
    ],
    example: `<mk-dropdown>
  <mk-button slot="trigger" variant="secondary">操作</mk-button>
  <mk-menu-item value="edit">編集する</mk-menu-item>
  <mk-menu-item value="copy">複製する</mk-menu-item>
  <hr>
  <mk-menu-item value="delete" danger>削除する</mk-menu-item>
</mk-dropdown>`,
    notes: [
      "項目を選ぶと mk-select（detail.value と detail.item）が出てメニューが閉じる。選んだ後の処理は使う側が持つ",
      "矢印キー・Home・End で項目を移動し、Enter かクリックで選ぶ。区切りは hr",
      "開閉のたびに mk-toggle（detail.open）",
    ],
  },
  {
    tag: "mk-toast-region",
    name: "Toast",
    category: "feedback",
    purpose:
      "画面の隅に重ねて出す通知。mk-toast-region が置き場所（読み上げ領域）で、その中に mk-toast を足し引きする。",
    useWhen: ["保存の完了やエラーなど、操作の結果を一時的に知らせるとき"],
    avoidWhen: [
      "読み飛ばされると困る注意（mk-callout）",
      "答えを求める確認（mk-dialog）",
    ],
    alternatives: ["mk-callout: 画面に残る注意書き"],
    children: [
      {
        tag: "mk-toast",
        purpose:
          '通知 1 つ。tone で色、slot="title" / "action"、閉じるボタンで mk-close',
      },
    ],
    example: `<mk-toast-region placement="bottom-end">
  <mk-toast tone="ok" close-label="閉じる"><span slot="title">保存しました</span>変更はすぐに反映されます。</mk-toast>
</mk-toast-region>
<script type="module">
  document.querySelector('mk-toast-region').addEventListener('mk-close', (e) => e.target.remove());
</script>`,
    notes: [
      "mk-toast-region はページに 1 つ、通知より先に置く。出す・消す・表示時間・並べる数は使う側が持つ",
      "mk-toast の閉じるボタンは mk-close を出すだけで、自分では消えない。使う側が要素を取り除く",
      'tone は info・ok・warn・danger。close-label の既定値は英語の "Close" なので、日本語の画面では付ける',
    ],
  },
  {
    tag: "mk-splash",
    name: "Splash",
    category: "overlay",
    purpose:
      "画面全体を背景色で覆い、中に入れたロゴなどの画像を中央に、画面に収めて出すスプラッシュ。close() で退場の動きの後に閉じる。",
    useWhen: [
      "ページを開いたときに、ロゴのアニメーションなどを画面いっぱいに一度だけ見せるとき",
    ],
    avoidWhen: [
      "操作を止めて答えてもらうとき（mk-dialog）",
      "一部分の読み込み中の表示（mk-loading）",
    ],
    alternatives: [
      "mk-dialog: 答えてもらうモーダル",
      "mk-loading: 読み込み中の表示",
    ],
    example: `<mk-splash id="splash" open>
  <img src="https://example.com/logo.svg" alt="サンプルのロゴ">
</mk-splash>
<script type="module">
  const splash = document.getElementById('splash');
  addEventListener('load', () => splash.close());
  splash.addEventListener('mk-close', () => splash.remove());
</script>`,
    notes: [
      "出すかどうか・いつ閉じるか（タイマー、初めての訪問だけ、読み込みの完了など）は使う側が持つ。部品はタイマーも保存もしない",
      "open 属性で出し、close() で閉じる。close() は拡大しながら薄くなる動き（約 0.35 秒）の後に open を外し、mk-close（detail.reason は method）を出す。動きの間はクリックを受けない",
      "「動きを減らす」設定では動きなしですぐ閉じる（mk-close は出る）。開いていないときの close() は何もしない",
      "中の img・picture・svg は画面からはみ出さず、切り抜かれずに収まる。読み上げ名は画像の alt。部品は画像を読み込まない",
    ],
  },
  {
    tag: "mk-accordion",
    name: "Accordion",
    category: "layout",
    purpose:
      "light DOM に書いたネイティブの details を、開け閉めできる項目の並びとして整える。",
    useWhen: ["よくある質問、詳細設定など、普段は閉じておく内容"],
    avoidWhen: ["常に見せておく区画（mk-panel）", "表示の切り替え（mk-tabs）"],
    example: `<mk-accordion>
  <details name="faq" open><summary>設定はどこに保存されますか</summary><p>このブラウザの中だけに保存されます。</p></details>
  <details name="faq"><summary>データを消すには</summary><p>設定画面の「データを消す」から消せます。</p></details>
</mk-accordion>`,
    notes: [
      "開け閉め・キーボード・読み上げはブラウザの details のまま",
      "同じ name を付けると 1 つだけ開く。summary の後の中身は要素 1 つにまとめる",
    ],
  },
  {
    tag: "mk-empty",
    name: "Empty state",
    category: "feedback",
    purpose:
      "一覧や画面に中身がまだないときの表示（アイコン・見出し・説明・ボタン）。",
    useWhen: ["一覧が 0 件のとき", "検索結果が 0 件のとき"],
    avoidWhen: [
      "読み込み中（mk-loading）",
      "取得に失敗したとき（mk-callout の danger）",
    ],
    example: `<mk-empty>
  <span slot="title">まだ項目がありません</span>
  最初の項目を追加すると、ここに一覧が出ます。
  <mk-button slot="action" size="sm">項目を追加</mk-button>
</mk-empty>`,
    notes: [
      "空かどうかの判断とボタンの処理は使う側が持つ",
      "表の中では、全部の列にまたがるセル（colspan）1 つに入れる",
      'slot="icon" に svg を入れるとアイコンが出る',
    ],
  },
  {
    tag: "mk-card",
    name: "Card",
    category: "layout",
    purpose:
      "画像・タイトル・メタ情報・本文・操作ボタンをまとめたカード。カード自体はリンクではない。",
    useWhen: [
      "作品・記事・商品などを同じ形のカードでグリッドに並べるとき",
      "1 つの項目に画像とボタンを添えて見せるとき",
    ],
    avoidWhen: [
      "カード全体を押してリンク先へ移動させたいとき（mk-link-card を使う）",
      "見出し付きの区画（mk-panel を使う）",
    ],
    alternatives: [
      "mk-link-card: カード全体がリンク",
      "mk-panel: 見出し付きの枠",
    ],
    example: `<mk-card>
  <img slot="image" src="https://example.com/thumbnail.png" alt="">
  <h3 slot="title">サンプルのタイトル</h3>
  <mk-tag slot="meta">#design</mk-tag>
  <mk-tag slot="meta">#web</mk-tag>
  カードの説明文が入ります。
  <mk-button slot="actions" size="sm" variant="secondary">詳しく見る</mk-button>
</mk-card>`,
    notes: [
      '幅は置いた場所いっぱいに広がる。並べるときは使う側が grid（repeat(auto-fill, minmax(…, 1fr)) など）で幅を決める。同じ行のカードは高さがそろい、slot="actions" は下端に付く',
      'slot="image" は 16:9 の枠に収まるように切り抜かれる。部品は画像を読み込まない。img は使う側が置く',
      'slot="title" には見出し要素（h3 など）を入れられる。見出しの余白と大きさはカードに合わせる',
      'slot="image"・slot="meta"・slot="actions" は中身がないときは出ない',
    ],
  },
  {
    tag: "mk-prose",
    name: "Prose",
    category: "content",
    purpose:
      "light DOM に書いたリッチな HTML（Markdown を変換した本文など）に、トークンだけで見た目を付ける。",
    useWhen: [
      "Markdown から作った記事やお知らせの本文を見せるとき",
      "見出し・段落・リスト・引用・コード・画像・表がまざった長い文章",
    ],
    avoidWhen: [
      "短い説明の段落（mk-text を使う）",
      "コードだけを見せる枠（mk-code を使う）",
      "比べるための表（mk-table を使う）",
    ],
    alternatives: [
      "mk-text: 1 段落の本文",
      "mk-code: コードブロック",
      "mk-table: データの表",
    ],
    example: `<mk-prose>
  <h2>はじめに</h2>
  <p>この文章は <a href="https://example.com/">サンプルのリンク</a> を含む本文です。<code>npm install</code> のような短いコードも書けます。</p>
  <ul><li>1 つ目の項目</li><li>2 つ目の項目</li></ul>
  <blockquote><p>引用の文章が入ります。</p></blockquote>
  <pre><code>const greeting = 'hello';</code></pre>
  <p><img src="https://example.com/image.png" alt="サンプルの画像"></p>
</mk-prose>`,
    notes: [
      "対象は h2〜h4・p・a・ul / ol・blockquote・code・pre・img・table・hr。HTML は使う側が書く（Markdown の変換や、信用できない HTML の無害化も使う側が持つ）",
      "GFM の Markdown を marked で変換した HTML をそのまま中に入れればよい。タスクリストのチェックボックス・取り消し線（del）・details も見た目が付く。部品は marked も Shiki も含まない",
      "GFM のアラート（> [!NOTE] など）は使う側が marked-alert を入れると div.markdown-alert になり、mk-callout と同じ見た目になる（note は info、tip と important は point、warning は warn、caution は danger の色）",
      "コードブロックに色を付けるときは、使う側が Shiki を createCssVariablesTheme({ variablePrefix: '--code-' }) のテーマで使い、出てきた pre.shiki をそのまま入れる。色は mk-code と同じ --code-* 変数",
      "画像は本文の幅より広がらない。幅の広い表とコードブロックはそれぞれ横にスクロールする",
      "本文の幅は最大 720px。文字の大きさはページの本文のまま",
    ],
  },
  {
    tag: "mk-avatar",
    name: "Avatar",
    category: "content",
    purpose:
      "light DOM に書いた img を丸く切り抜いて見せる（プロフィール画像など）。",
    useWhen: ["人やアカウントの顔写真・アイコンを見せるとき"],
    avoidWhen: ['記事やカードのサムネイル（mk-card の slot="image" を使う）'],
    example: `<mk-avatar size="lg"><img src="https://example.com/avatar.png" alt="サンプルの利用者"></mk-avatar>`,
    notes: [
      "size は sm（32px）・md（既定、48px）・lg（96px）",
      "部品は画像を読み込まない。img と alt は使う側が書く。名前を横に書くなら alt は空にする",
    ],
  },
];

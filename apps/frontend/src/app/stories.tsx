// The catalog's stories: one per component, with the controls shown in the side panel and the
// preview built from the control values. The snapshot tests open a story with its controls set
// from the URL (tests/visual/cases.ts), so control names and values are part of that contract.
import type { Child } from "hono/jsx";
import { samples } from "./markdown-samples.ts";

// The source of markdown.ts, shown under the Markdown story. import.meta.glob with ?raw gives the
// same string as `import x from "./markdown.ts?raw"`, which the import plugin reads as a missing
// default export of markdown.ts.
const markdownSource =
  Object.values(
    import.meta.glob<string>("./markdown.ts", {
      query: "?raw",
      import: "default",
      eager: true,
    }),
  )[0] ?? "";

export type Control =
  | [key: string, kind: "seg", options: Array<string>]
  | [key: string, kind: "text" | "number", initial: string];
export type Props = Record<string, string>;
export type Env = { dark: boolean; accent: string };
export type Story = {
  id: string;
  name: string;
  desc: string;
  c: Array<Control>;
  r: (p: Props, env: Env) => Child;
  /** Layout that only the catalog's preview needs (a width, a grid, a demo control). It wraps
   * the preview but stays out of the markup shown under it, which is only what r returns. */
  wrap?: (p: Props, view: Child) => Child;
  /** More code to show under the markup, such as the Markdown source and the code that renders it. */
  extra?: (p: Props) => Array<{ title: string; text: string }>;
  wide?: boolean;
  roomy?: boolean;
};

// Accent picker の作例に並べるプリセット（tokens.css の data-accent の値と、読み上げ用の名前）
const ACCENT_NAMES: Array<[id: string, name: string]> = [
  ["teal", "ティール"],
  ["cyan", "シアン"],
  ["sky", "スカイ"],
  ["indigo", "インディゴ"],
  ["lavender", "ラベンダー"],
  ["orchid", "オーキッド"],
  ["pink", "ピンク"],
];
// Avatar・Splash の作例用の画像（外部の画像は読み込まない）
const AVATAR_IMG =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='25' r='12' fill='%23888'/><path d='M10 62c2-14 11-21 22-21s20 7 22 21z' fill='%23888'/></svg>";
const SPLASH_IMG =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect x='10' y='10' width='100' height='100' rx='24' fill='%23888' fill-opacity='.25'/><circle cx='60' cy='60' r='26' fill='%23888'/></svg>";
// Link card の作例用の画像。大きさで layout="auto" の判定が変わるので、幅と高さを持たせる
const WIDE_IMG =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='630' viewBox='0 0 1200 630'><rect width='1200' height='630' fill='%23888' fill-opacity='.25'/><circle cx='600' cy='315' r='120' fill='%23888'/></svg>";
const SQUARE_IMG =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='400' height='400' fill='%23888' fill-opacity='.25'/><circle cx='200' cy='200' r='90' fill='%23888'/></svg>";
// Link card に OGP 取得 API（apps/backend の GET /api/ogp）を読ませる例。ogp-origin にサーバーの
// オリジンだけを渡すと、部品が /api/ogp を足して読み、中身を入れる
const OGP_ORIGIN_EXAMPLE = `<!-- ogp-origin は Worker を置いたサーバーのオリジン。読んでいる間は骨組み、読めなければ中に書いた URL のカード -->
<mk-link-card href="https://example.com/article" layout="auto" ogp-origin="https://example.com">
  https://example.com/article
</mk-link-card>`;
// 部品に読ませず、使う側で取得して組み立てる例。値は textContent と属性で入れ、HTML として解釈させない
const OGP_API_EXAMPLE = `// GET /api/ogp?url=… は { title, description, image, url, cardType } を返す
const API = 'https://example.com/api/ogp'; // Worker を置いたホスト

async function linkCard(href) {
  const card = document.createElement('mk-link-card');
  card.href = href;
  card.layout = 'auto';
  const res = await fetch(\`\${API}?url=\${encodeURIComponent(href)}\`);
  if (!res.ok) {
    // 取れなかったときは URL だけのカードにする
    card.textContent = href;
    return card;
  }
  const ogp = await res.json();
  card.href = ogp.url;
  card.cardType = ogp.cardType;
  if (ogp.image) {
    const img = document.createElement('img');
    img.slot = 'image';
    img.src = ogp.image;
    img.alt = '';
    card.append(img);
  }
  const description = document.createElement('span');
  description.slot = 'description';
  description.textContent = ogp.description;
  const url = document.createElement('span');
  url.slot = 'url';
  url.textContent = new URL(ogp.url).hostname;
  card.append(ogp.title, description, url);
  return card;
}

document.querySelector('#links').append(await linkCard('https://example.com/'));`;
const FEED: Array<[string, string, string, Array<string>]> = [
  [
    "Workers の新しい料金プランが発表された",
    "cloudflare-blog",
    "2026-12-20",
    ["workers"],
  ],
  ["Hono 5 のリリースノート", "github", "2026-12-19", ["hono", "release"]],
  [
    "D1 の読み取りレプリカが一般提供に",
    "cloudflare-blog",
    "2026-12-18",
    ["d1"],
  ],
  ["Go 1.27 の新機能まとめ", "zenn", "2026-12-17", ["go"]],
  ["Rust で書く小さな CLI", "qiita", "2026-12-15", ["rust", "cli"]],
];

/** Puts a space between inline items, as markup written on one line would have. */
const spaced = (items: Array<Child>): Array<Child> =>
  items.flatMap((x, i) => (i ? [" ", x] : [x]));
/** Leaves an attribute out unless the condition holds. */
const when = <T,>(cond: boolean, value: T) => (cond ? value : undefined);

const LinkIcon = () => (
  <svg
    slot="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="8" />
    <path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16" />
  </svg>
);

const Meter = (p: Props) => {
  const v = Math.max(0, +p.value || 0),
    m = Math.max(1, +p.max || 1),
    pc = Math.round(Math.min(100, (v / m) * 100));
  return (
    <mk-meter value={p.value} max={p.max} unit={p.unit || ""} tone={p.tone}>
      {p.label}
      <span slot="legend">バーは上限に対する使用割合（{pc}%）</span>
    </mk-meter>
  );
};

const Empty = (p: Props) => (
  <mk-empty>
    {p.icon === "on" && (
      <svg
        slot="icon"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        <path d="M3 13l3-8h12l3 8v6H3z" />
        <path d="M3 13h5l1 3h6l1-3h5" />
      </svg>
    )}
    <span slot="title">まだ項目がありません</span>
    最初の項目を追加すると、ここに一覧が出ます。
    {p.action === "on" && (
      <mk-button slot="action" size="sm">
        項目を追加
      </mk-button>
    )}
  </mk-empty>
);

export const stories: Array<Story> = [
  {
    id: "button",
    name: "Button",
    desc: "操作のボタン。primary はアクセントの塗り、その上の文字は on-accent。アイコンだけのときは label が読み上げ用の名前。loading の間は押しても何も起きない。",
    c: [
      ["variant", "seg", ["primary", "secondary", "ghost", "danger"]],
      ["size", "seg", ["sm", "md", "lg"]],
      ["label", "text", "保存する"],
      ["disabled", "seg", ["off", "on"]],
      ["icon", "seg", ["off", "on", "only"]],
      ["loading", "seg", ["off", "on"]],
    ],
    r: (p) => (
      <mk-button
        variant={p.variant}
        size={p.size}
        disabled={p.disabled === "on"}
        loading={p.loading === "on"}
        label={when(p.icon === "only", p.label)}
      >
        {p.icon !== "off" && (
          <svg
            slot="icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        )}
        {p.icon === "only" ? "" : p.label}
      </mk-button>
    ),
  },
  {
    id: "link",
    name: "Link",
    desc: 'リンク。本文の中ではアクセントの文字。slot="icon" の svg は文字の前に付き、文字がなければ四角いアイコンのリンクになる（label が読み上げ名）。',
    c: [
      ["icon", "seg", ["off", "on", "only"]],
      ["text", "text", "Cloudflare Workers の制限"],
    ],
    r: (p) =>
      p.icon === "only" ? (
        spaced([
          <mk-link key="text" href="#" label={p.text}>
            <LinkIcon />
          </mk-link>,
          <mk-link key="service" href="#" label="サンプルのサービス">
            <LinkIcon />
          </mk-link>,
        ])
      ) : (
        <mk-text>
          詳しくは{" "}
          <mk-link href="#">
            {p.icon === "on" && <LinkIcon />}
            {p.text}
          </mk-link>{" "}
          を見てください。
        </mk-text>
      ),
  },
  {
    id: "heading",
    name: "Heading",
    desc: "見出し。アクセントを使うのは装飾の線か文字のどちらか一方。",
    c: [
      ["level", "seg", ["h1", "h2", "h3"]],
      ["style", "seg", ["plain", "accent", "bar", "under"]],
      ["text", "text", "D1 と KV の使い分け"],
    ],
    r: (p) => {
      const H = p.level === "h2" || p.level === "h3" ? p.level : "h1";
      return (
        <mk-heading variant={p.style}>
          <H>{p.text}</H>
        </mk-heading>
      );
    },
  },
  {
    id: "text",
    name: "Text",
    desc: "本文と補助テキスト。強調はアクセント。",
    c: [["tone", "seg", ["default", "muted"]]],
    r: (p) => (
      <mk-text tone={when(p.tone === "muted", "muted")}>
        Workers の無料枠は 1 日 <strong>10 万リクエスト</strong>
        です。超えるとその日はエラーを返すので、通知を早めに出しておくと安心です。
      </mk-text>
    ),
  },
  {
    id: "pill",
    name: "Status pill",
    desc: "状態の表示。状態色だけはアクセントと別枠（区別のため）。",
    c: [
      ["level", "seg", ["ok", "warn", "danger", "muted", "accent"]],
      ["label", "text", "有効"],
    ],
    r: (p) => <mk-pill level={p.level}>{p.label}</mk-pill>,
  },
  {
    id: "tag",
    name: "Tag",
    desc: '記事やフィードのタグ。選択中だけアクセント。中に a を書くとタグの形のリンクになり、a の aria-current で今の分類を示す。アイコンは slot="icon" に入れる。',
    c: [
      ["selected", "seg", ["off", "on"]],
      ["link", "seg", ["off", "on"]],
      ["icon", "seg", ["off", "on"]],
    ],
    r: (p) =>
      spaced(
        ["workers", "d1", "r2", "hono"].map((t, i) => {
          const cur = p.selected === "on" && i === 0;
          const icon = p.icon === "on" && <LinkIcon />;
          const name = p.icon === "on" ? t : `#${t}`;
          return p.link === "on" ? (
            <mk-tag key={t}>
              {icon}
              <a href="#" aria-current={when(cur, "page")}>
                {name}
              </a>
            </mk-tag>
          ) : (
            <mk-tag key={t} selected={cur}>
              {icon}
              {name}
            </mk-tag>
          );
        }),
      ),
  },
  {
    id: "callout",
    name: "Callout",
    desc: "注意書き。point はアクセント、warn / danger は状態色。",
    c: [
      ["kind", "seg", ["point", "info", "warn", "danger"]],
      ["title", "text", "ポイント"],
    ],
    r: (p) => (
      <mk-callout kind={p.kind}>
        <span slot="title">{p.title}</span>KV は書き込みが反映されるまで最大 60
        秒かかります。読み直しが必要な処理は D1 を使います。
      </mk-callout>
    ),
  },
  {
    id: "panel",
    name: "Panel",
    desc: "見出し付きの枠。ダッシュボードの区画などに使う。",
    c: [
      ["style", "seg", ["plain", "accent"]],
      ["title", "text", "Workers"],
    ],
    r: (p) => (
      <mk-panel variant={p.style}>
        <span slot="header">{p.title}</span>
        <mk-pill slot="header" level="ok">
          正常
        </mk-pill>
        <Meter label="リクエスト" value="62" max="100" unit="k" tone="auto" />
        <Meter label="CPU 時間" value="91" max="100" unit="%" tone="auto" />
      </mk-panel>
    ),
    wide: false,
  },
  {
    id: "tabs",
    name: "Tabs",
    desc: "切り替えタブ。矢印キーと Home / End で移動して選ぶ。無効のタブは飛ばす。",
    c: [
      ["style", "seg", ["line", "pill"]],
      ["count", "seg", ["2", "3", "4"]],
      ["disabled", "seg", ["off", "on"]],
    ],
    r: (p) => (
      <mk-tabs variant={p.style}>
        {["GitHub", "Cloudflare", "PR", "設定"]
          .slice(0, +p.count)
          .map((t, i, a) => (
            <mk-tab
              key={t}
              selected={i === 0}
              disabled={p.disabled === "on" && i === a.length - 1}
            >
              {t}
            </mk-tab>
          ))}
      </mk-tabs>
    ),
  },
  {
    id: "meter",
    name: "Meter",
    desc: "使用量のバー。auto は 80% 以上で warn、95% 以上で danger。",
    c: [
      ["label", "text", "Codespaces 使用時間"],
      ["value", "number", "42"],
      ["max", "number", "60"],
      ["unit", "text", "h"],
      ["tone", "seg", ["auto", "accent"]],
    ],
    r: (p) => <Meter {...p} />,
  },
  {
    id: "seek",
    name: "Seek bar",
    desc: "動画のシークバーのような位置のバー。押すかドラッグして飛ぶ。矢印キー・Home・End でも動く。動かしている間は値が変わるたびに mk-input、手を離したときに mk-change を出す。値が指す先（ページ・時間）を出し分けるのは使う側。",
    c: [
      ["value", "number", "3"],
      ["min", "number", "1"],
      ["max", "number", "7"],
    ],
    r: (p) => (
      <mk-seek
        value={p.value}
        min={p.min}
        max={p.max}
        label="スライドの位置"
      ></mk-seek>
    ),
    wrap: (_p, view) => <div class="demo-wide">{view}</div>,
  },
  {
    id: "linkcard",
    name: "Link card",
    desc: 'OGP 風のリンクカード。auto は card-type が summary_large_image か、画像が幅 300px 以上で横長（幅が高さの 1.2 倍以上）なら大きいカード（vert）、それ以外は小さいカード（row）。画像がなければ小さいカード。slot="image" が空なら画像の枠を出さない。続けて並べると間が空く。ogp-origin に mono-kit のサーバーのオリジンを渡すと、部品が /api/ogp から OGP を読んで中身を入れる（読んでいる間は骨組み、読めなければ中に書いた URL のカード）。',
    c: [
      ["layout", "seg", ["row", "vert", "auto"]],
      ["image", "seg", ["placeholder", "wide", "square", "none"]],
      ["card", "seg", ["summary", "summary_large_image"]],
      ["count", "seg", ["1", "2"]],
      ["context", "seg", ["plain", "prose"]],
      ["title", "text", "サンプル記事のタイトル"],
      ["domain", "text", "example.com"],
    ],
    r: (p) => {
      const card = (title: string) => (
        <mk-link-card
          href="#"
          layout={p.layout}
          card-type={when(p.card !== "summary", p.card)}
        >
          {p.image === "placeholder" && <span slot="image">OGP</span>}
          {(p.image === "wide" || p.image === "square") && (
            <img
              slot="image"
              src={p.image === "wide" ? WIDE_IMG : SQUARE_IMG}
              alt=""
            />
          )}
          {title}
          <span slot="description">
            リンク先ページの説明文が入ります。長いときは 2 行で切ります。
          </span>
          <span slot="url">{p.domain}</span>
        </mk-link-card>
      );
      const cards =
        p.count === "2" ? (
          <>
            {card(p.title)}
            {card("2 つめのサンプル記事")}
          </>
        ) : (
          card(p.title)
        );
      // prose: Markdown の本文（mk-prose）の中に置いたとき。mk-prose の img の指定を受けても形が崩れない
      return p.context === "prose" ? (
        <mk-prose>
          <p>本文の段落。</p>
          {cards}
        </mk-prose>
      ) : (
        cards
      );
    },
    // 2 枚や本文の中のときは、カタログの枠の gap ではなく部品の間隔で並ぶように 1 つの箱に入れる
    wrap: (p, view) =>
      p.count === "2" || p.context === "prose" ? (
        <div class="demo-wide">{view}</div>
      ) : (
        view
      ),
    extra: () => [
      {
        title: "ogp-origin で OGP 取得 API を読ませる",
        text: OGP_ORIGIN_EXAMPLE,
      },
      {
        title: "OGP 取得 API の結果を使う側で組み立てる",
        text: OGP_API_EXAMPLE,
      },
    ],
  },
  {
    id: "feed",
    name: "Feed list",
    desc: '記事やお知らせのフィード一覧。項目が 1 つもないときだけ、slot="empty" の中身（mk-empty など）を出す。',
    c: [
      ["count", "seg", ["3", "5", "0"]],
      ["tags", "seg", ["on", "off"]],
    ],
    r: (p) => (
      <mk-feed>
        {FEED.slice(0, +p.count).map((f) => (
          <mk-feed-item key={f[0]} href="#">
            {f[0]}
            <span slot="source">{f[1]}</span>
            <span slot="date">{f[2]}</span>
            {p.tags === "on" &&
              f[3].map((t) => (
                <mk-tag key={t} slot="tags">
                  #{t}
                </mk-tag>
              ))}
          </mk-feed-item>
        ))}
        <mk-empty slot="empty">
          <span slot="title">まだ記事がありません</span>
          新しい記事が届くと、ここに一覧が出ます。
        </mk-empty>
      </mk-feed>
    ),
  },
  {
    id: "nav",
    name: "Nav",
    desc: 'サイト内ナビ。今いるページだけアクセント。mk-app-bar やドロワーの中では variant="plain" で枠を外す。',
    c: [
      ["direction", "seg", ["row", "vertical"]],
      ["variant", "seg", ["boxed", "plain"]],
      ["current", "seg", ["一覧", "クイズ", "設定"]],
    ],
    r: (p) => (
      <mk-nav
        direction={p.direction}
        variant={when(p.variant === "plain", "plain")}
      >
        {["一覧", "クイズ", "ロードマップ", "設定"].map((t) => (
          <a key={t} href="#" aria-current={when(t === p.current, "page")}>
            {t}
          </a>
        ))}
      </mk-nav>
    ),
  },
  {
    id: "menubutton",
    name: "Menu button",
    desc: "メニューやドロワーを開く三本線のボタン。開いている間は使う側が expanded を付け、アイコンが × になる。このページの左上のメニューもこれで開く。",
    c: [
      ["expanded", "seg", ["off", "on"]],
      ["label", "text", "メニュー"],
    ],
    r: (p) => (
      <mk-menu-button
        label={p.label}
        expanded={p.expanded === "on"}
      ></mk-menu-button>
    ),
  },
  {
    id: "appbar",
    name: "App bar",
    desc: 'サイトの一番上のヘッダー。サイト名・ナビ・操作を 1 行に並べる。幅が collapse より狭いとナビを隠し、slot="menu" のメニューのボタンを出す（ドロワーを開くのは使う側）。',
    c: [
      ["width", "seg", ["wide", "narrow"]],
      ["current", "seg", ["ホーム", "記事", "概要"]],
    ],
    r: (p, env) => (
      <mk-app-bar collapse="560">
        <a slot="brand" href="#">
          サンプルのサイト
        </a>
        <mk-nav variant="plain">
          {["ホーム", "記事", "概要"].map((t) => (
            <a key={t} href="#" aria-current={when(t === p.current, "page")}>
              {t}
            </a>
          ))}
        </mk-nav>
        <mk-theme-toggle
          slot="actions"
          theme={env.dark ? "dark" : "light"}
          label="表示モードを切り替える"
        ></mk-theme-toggle>
        <mk-menu-button slot="menu" label="メニュー"></mk-menu-button>
      </mk-app-bar>
    ),
    wrap: (p, view) => (
      <div class={p.width === "wide" ? "demo-wide" : "demo-narrow"}>{view}</div>
    ),
  },
  {
    id: "toc",
    name: "Table of contents",
    desc: '記事の見出しへ飛ぶ目次。スクロールに合わせて、画面の上から offset の線を過ぎた最後の見出しのリンクに aria-current="location" を付けてアクセントにする（この作例には見出しがないので、current で付けている）。data-level="3" で一段下げる。',
    c: [
      ["levels", "seg", ["2", "2-3"]],
      ["current", "seg", ["はじめに", "手順", "まとめ"]],
    ],
    r: (p) => (
      <mk-toc label="目次">
        {(
          [
            ["はじめに", 2],
            ["準備", 3],
            ["手順", 2],
            ["設定ファイル", 3],
            ["まとめ", 2],
          ] as const
        ).flatMap(([t, l]) =>
          p.levels === "2-3" || l === 2
            ? [
                <a
                  key={t}
                  href={`#toc-${t}`}
                  data-level={when(l === 3, "3")}
                  aria-current={when(t === p.current, "location")}
                >
                  {t}
                </a>,
              ]
            : [],
        )}
      </mk-toc>
    ),
  },
  {
    id: "list",
    name: "List",
    desc: "縦に並んだ項目から 1 つを選ぶリスト。押すか Enter・Space で選び、上下の矢印キー・Home・End はフォーカスだけを動かす。無効の項目は飛ばす。",
    c: [
      ["selected", "seg", ["概要", "メンバー", "履歴"]],
      ["disabled", "seg", ["off", "on"]],
    ],
    r: (p) => (
      <mk-list label="表示する項目">
        {["概要", "メンバー", "履歴", "アーカイブ"].map((t, i) => (
          <mk-list-item
            key={t}
            value={`item-${i + 1}`}
            selected={t === p.selected}
            disabled={p.disabled === "on" && i === 3}
          >
            {t}
          </mk-list-item>
        ))}
      </mk-list>
    ),
  },
  {
    id: "loading",
    name: "Loading",
    desc: "読み込み中の表示。動きは「動きを減らす」設定で止まる。",
    c: [
      ["kind", "seg", ["spinner", "dots", "skeleton"]],
      ["size", "seg", ["24", "32", "48"]],
    ],
    r: (p) => (
      <mk-loading kind={p.kind} size={p.size} label="読み込み中"></mk-loading>
    ),
  },
  {
    id: "toggle",
    name: "Theme toggle",
    desc: "ダーク/ライトの切り替えボタン。押すと自分の theme を切り替えて mk-change を出し、このページはそれを受けて切り替わる。",
    c: [],
    r: (_p, env) => (
      <mk-theme-toggle
        id="demo-toggle"
        theme={env.dark ? "dark" : "light"}
        label="表示モードを切り替える"
      ></mk-theme-toggle>
    ),
  },
  {
    id: "accent",
    name: "Accent picker",
    desc: "アクセント色のプリセットを選ぶ色見本の並び。押すか左右の矢印キー・Home・End で選ぶと mk-change を出し、このページはそれを受けてアクセントを切り替える。size=sm は狭いヘッダー向けの小さい色見本。",
    c: [["size", "seg", ["md", "sm"]]],
    r: (p, env) => (
      <mk-accent-picker
        id="demo-accent"
        label="アクセント色"
        size={when(p.size === "sm", "sm")}
      >
        {ACCENT_NAMES.map(([id, name]) => (
          <mk-accent key={id} value={id} selected={id === env.accent}>
            {name}
          </mk-accent>
        ))}
      </mk-accent-picker>
    ),
  },
  {
    id: "code",
    name: "Code block",
    desc: "コードブロック。キーワードはアクセント、コメントは灰色、文字列は本文の色と灰色の中間、そのほかは本文の色。",
    c: [
      ["header", "seg", ["on", "off"]],
      ["highlight", "seg", ["class", "shiki"]],
    ],
    // Text between the spans is written as strings so the line breaks stay as they are.
    // highlight=shiki leaves the code to the page script, which puts Shiki's inline output in.
    r: (p) => (
      <mk-code data-highlight={when(p.highlight === "shiki", "typescript")}>
        {p.header === "on" && (
          <>
            <span slot="header">src/index.ts</span>
            <button slot="header" class="copy" type="button">
              コピー
            </button>
          </>
        )}
        {p.highlight !== "shiki" && (
          <>
            <span class="k">import</span>
            {" { Hono } "}
            <span class="k">from</span> <span class="s">{"'hono'"}</span>
            {"\n"}
            <span class="k">const</span>
            {" app = "}
            <span class="k">new</span>
            {" Hono()\napp.get("}
            <span class="s">{"'/'"}</span>
            {", (c) => c.text("}
            <span class="s">{"'ok'"}</span>
            {")) "}
            <span class="m">{"// ヘルスチェック"}</span>
            {"\n"}
            <span class="k">export default</span>
            {" app"}
          </>
        )}
      </mk-code>
    ),
    extra: (p) =>
      p.highlight === "shiki"
        ? [{ title: "変換の実装（Shiki）", text: markdownSource }]
        : [],
  },
  {
    id: "table",
    name: "Table",
    desc: "表。行にカーソルを乗せるとアクセントの薄色。並べ替えた列の th に aria-sort を付けると矢印が出る（並べ替えの処理は使う側が持つ）。数値の列は data-num で右寄せ、最後の列に data-actions を付けると行の操作ボタンが右端に並ぶ。",
    c: [
      ["style", "seg", ["plain", "striped"]],
      ["sort", "seg", ["none", "ascending", "descending"]],
      ["num", "seg", ["off", "on"]],
      ["actions", "seg", ["off", "on"]],
    ],
    r: (p) => {
      const rows: Array<[string, string, string, number]> = [
        ["Workers", "10万 req/日", "ok", 1204],
        ["D1", "5GB", "ok", 86],
        ["R2", "10GB", "warn", 12_530],
        ["KV", "1GB", "ok", 3],
      ];
      if (p.sort !== "none") {
        rows.sort((a, b) => a[0].localeCompare(b[0]));
        if (p.sort === "descending") {
          rows.reverse();
        }
      }
      const num = p.num === "on",
        act = p.actions === "on";
      return (
        <mk-table variant={p.style}>
          <table>
            <thead>
              <tr>
                <th aria-sort={when(p.sort !== "none", p.sort)}>サービス</th>
                <th>無料枠</th>
                {num && <th data-num>件数</th>}
                <th>状態</th>
                {act && <th data-actions>操作</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]}>
                  <td>{r[0]}</td>
                  <td>{r[1]}</td>
                  {num && <td data-num>{r[3].toLocaleString("en-US")}</td>}
                  <td>
                    <mk-pill level={r[2]}>
                      {r[2] === "ok" ? "余裕" : "注意"}
                    </mk-pill>
                  </td>
                  {act && (
                    <td data-actions>
                      {spaced([
                        <mk-button key="edit" size="sm" variant="secondary">
                          編集
                        </mk-button>,
                        <mk-button key="delete" size="sm" variant="ghost">
                          削除
                        </mk-button>,
                      ])}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </mk-table>
      );
    },
  },
  {
    id: "field",
    name: "Field",
    desc: "ラベル・補足・エラーの並び。ラベルと入力欄は使う側が書く。必須の印は表示だけなので、入力欄にも required を付ける。",
    c: [
      ["state", "seg", ["hint", "error"]],
      ["required", "seg", ["off", "on"]],
      ["label", "text", "メールアドレス"],
    ],
    r: (p) => {
      const err = p.state === "error",
        req = p.required === "on";
      return (
        <mk-field required={req}>
          <label for="demo-fd">{p.label}</label>
          <mk-input>
            <input
              id="demo-fd"
              type="email"
              value={err ? "name@" : "name@example.com"}
              required={req}
              aria-invalid={when(err, "true")}
            />
          </mk-input>
          {err ? (
            <span slot="error">メールアドレスの形になっていません</span>
          ) : (
            <span slot="hint">確認のメールが届きます</span>
          )}
        </mk-field>
      );
    },
  },
  {
    id: "dialog",
    name: "Dialog",
    desc: "モーダルのダイアログ。Esc と閉じるボタンで閉じ、背景のクリックでは閉じない。閉じたらフォーカスは開く前の場所に戻る。start / end はドロワー、bottom はシート。",
    c: [
      ["open", "seg", ["off", "on"]],
      ["placement", "seg", ["center", "start", "end", "bottom"]],
      ["size", "seg", ["md", "sm", "lg"]],
    ],
    r: (p) => (
      <>
        <mk-button variant="secondary" id="demo-open">
          ダイアログを開く
        </mk-button>
        <mk-dialog
          id="demo-dialog"
          placement={p.placement}
          size={p.size}
          close-label="閉じる"
          open={p.open === "on"}
        >
          <span slot="header">変更を保存しますか</span>
          <mk-text>保存しないで閉じると、入力した内容は消えます。</mk-text>
          <mk-button slot="footer" variant="secondary" data-close>
            キャンセル
          </mk-button>
          <mk-button slot="footer" data-close>
            保存する
          </mk-button>
        </mk-dialog>
      </>
    ),
  },
  {
    id: "popover",
    name: "Popover",
    desc: "ボタンの横に出す小さな枠。もう一度押すか、Esc か外側のクリックで閉じる。位置は上下左右から選び、画面の端での位置の調整はしない。",
    c: [
      ["open", "seg", ["off", "on"]],
      ["placement", "seg", ["bottom", "top", "left", "right"]],
    ],
    r: (p) => (
      <mk-popover placement={p.placement} open={p.open === "on"}>
        <mk-button slot="trigger" variant="secondary">
          詳しく
        </mk-button>
        <mk-text>数値は毎日 0 時に更新されます。</mk-text>
      </mk-popover>
    ),
    roomy: true,
  },
  {
    id: "dropdown",
    name: "Dropdown menu",
    desc: "ボタンから開くメニュー。矢印キーと Home / End で移動し、Enter かクリックで選ぶ。Esc・Tab・外側のクリックで閉じる。選んだ後の処理は使う側が持つ。",
    c: [
      ["open", "seg", ["off", "on"]],
      ["placement", "seg", ["bottom", "top", "left", "right"]],
    ],
    r: (p) => (
      <mk-dropdown placement={p.placement} open={p.open === "on"}>
        <mk-button slot="trigger" variant="secondary">
          操作
        </mk-button>
        <mk-menu-item value="edit">編集する</mk-menu-item>
        <mk-menu-item value="copy">複製する</mk-menu-item>
        <mk-menu-item value="archive" disabled>
          アーカイブする
        </mk-menu-item>
        <hr />
        <mk-menu-item value="delete" danger>
          削除する
        </mk-menu-item>
      </mk-dropdown>
    ),
    roomy: true,
  },
  {
    id: "toast",
    name: "Toast",
    desc: "画面の隅に重ねて出す通知。読み上げ用の領域（mk-toast-region）に入れる。出す判断・表示時間・並べる数は使う側が持つ。閉じるボタンは mk-close を出すだけなので、使う側が取り除く。",
    c: [
      ["tone", "seg", ["info", "ok", "warn", "danger"]],
      [
        "placement",
        "seg",
        ["bottom-end", "bottom-start", "top-end", "top-start"],
      ],
      ["action", "seg", ["on", "off"]],
    ],
    r: (p) => (
      <mk-toast-region placement={p.placement}>
        <mk-toast close-label="閉じる">
          <span slot="title">同期を始めました</span>終わるまで数分かかります。
        </mk-toast>
        <mk-toast tone={p.tone} close-label="閉じる">
          <span slot="title">
            {
              (
                {
                  info: "新しいバージョンがあります",
                  ok: "保存しました",
                  warn: "接続が不安定です",
                  danger: "保存できませんでした",
                } as Props
              )[p.tone]
            }
          </span>
          詳しくは履歴で確認できます。
          {p.action === "on" && (
            <mk-button slot="action" variant="secondary" size="sm">
              履歴を見る
            </mk-button>
          )}
        </mk-toast>
      </mk-toast-region>
    ),
  },
  {
    id: "splash",
    name: "Splash",
    desc: "画面全体を背景色で覆い、中の画像を中央に画面に収めて出す。close() で拡大しながら薄くなって閉じ、mk-close を出す（「動きを減らす」設定ではすぐ閉じる）。出す・閉じる判断は使う側が持つ。画像はサンプルの代わり。",
    c: [["open", "seg", ["off", "on"]]],
    r: (p) => (
      <>
        <mk-button variant="secondary" id="demo-splash-open">
          スプラッシュを出す
        </mk-button>
        <mk-splash id="demo-splash" open={p.open === "on"}>
          <img src={SPLASH_IMG} width="240" height="240" alt="サンプルのロゴ" />
        </mk-splash>
      </>
    ),
    // The button that closes the splash in the catalog sits above it; a page closes it from its own logic.
    wrap: (_p, view) => (
      <>
        {view}
        <div class="demo-splash-close">
          <mk-button id="demo-splash-close">スプラッシュを閉じる</mk-button>
        </div>
      </>
    ),
  },
  {
    id: "accordion",
    name: "Accordion",
    desc: "開け閉めできる項目の並び。中身はネイティブの details なので、開け閉め・キーボード・読み上げはブラウザのまま。同じ name を付けると 1 つだけ開く。",
    c: [
      ["open", "seg", ["first", "none", "all"]],
      ["exclusive", "seg", ["off", "on"]],
    ],
    r: (p) => (
      <mk-accordion>
        {[
          [
            "対応しているブラウザは",
            "最新の Chrome・Edge・Firefox・Safari です。",
          ],
          [
            "設定はどこに保存されますか",
            "このブラウザの中だけに保存されます。",
          ],
          ["データを消すには", "設定画面の「データを消す」から消せます。"],
        ].map((q, i) => (
          <details
            key={q[0]}
            name={when(p.exclusive === "on", "demo-acc")}
            open={p.open === "all" || (p.open === "first" && i === 0)}
          >
            <summary>{q[0]}</summary>
            <p>{q[1]}</p>
          </details>
        ))}
      </mk-accordion>
    ),
  },
  {
    id: "empty",
    name: "Empty state",
    desc: "中身がまだないときの表示。空かどうかの判断とボタンの処理は使う側が持つ。表の中に置くときは、1 行を全部の列にまたがるセルにして入れる。",
    c: [
      ["place", "seg", ["plain", "table"]],
      ["icon", "seg", ["on", "off"]],
      ["action", "seg", ["on", "off"]],
    ],
    r: (p) =>
      p.place === "table" ? (
        <mk-table>
          <table>
            <thead>
              <tr>
                <th>名前</th>
                <th>更新日</th>
                <th>状態</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={3}>
                  <Empty {...p} />
                </td>
              </tr>
            </tbody>
          </table>
        </mk-table>
      ) : (
        <Empty {...p} />
      ),
  },
  {
    id: "card",
    name: "Card",
    desc: "画像・タイトル・メタ情報・本文・操作ボタンをまとめたカード。カード自体はリンクではない。幅は置いた場所いっぱいに広がるので、並べ方は使う側の grid で決める。同じ行のカードは高さがそろい、ボタンは下端に付く。画像はサンプルの代わり。",
    c: [
      ["image", "seg", ["on", "off"]],
      ["meta", "seg", ["on", "off"]],
      ["actions", "seg", ["on", "off"]],
    ],
    r: (p) => (
      <>
        {(
          [
            [
              "サンプルのタイトル",
              ["design", "web"],
              "カードの説明文が入ります。",
            ],
            [
              "2 つ目のカード",
              ["release"],
              "説明が長いときも、同じ行のカードは高さがそろい、ボタンは下端に付きます。",
            ],
            ["3 つ目のカード", ["note"], "短い説明。"],
          ] as Array<[string, Array<string>, string]>
        ).map((c) => (
          <mk-card key={c[0]}>
            {p.image === "on" && <span slot="image">IMG</span>}
            <h3 slot="title">{c[0]}</h3>
            {p.meta === "on" &&
              c[1].map((t) => (
                <mk-tag key={t} slot="meta">
                  #{t}
                </mk-tag>
              ))}
            {c[2]}
            {p.actions === "on" && (
              <mk-button slot="actions" size="sm" variant="secondary">
                詳しく見る
              </mk-button>
            )}
          </mk-card>
        ))}
      </>
    ),
    wrap: (_p, view) => <div class="demo-grid">{view}</div>,
  },
  {
    id: "prose",
    name: "Prose",
    desc: "Markdown を変換した本文などのリッチな HTML に、トークンだけで見た目を付ける。この作例は GFM の Markdown を marked・marked-alert・Shiki で HTML にして mk-prose に入れている。画像は本文の幅より広がらず、幅の広い表とコードはそれぞれ横にスクロールする。mono-kit は marked も Shiki も含まず、使う側が入れる。Shiki は CSS 変数のテーマ（variablePrefix は --code-）にすると mk-prose と mk-code の色になる。下に Markdown の原文と変換の実装を載せる。画像はサンプルの代わり。",
    c: [["sample", "seg", ["article", "alerts", "code"]]],
    r: (p) => <mk-prose data-markdown={p.sample}></mk-prose>,
    extra: (p) => [
      { title: "Markdown", text: samples[p.sample] },
      {
        title: "変換の実装（marked・marked-alert・Shiki）",
        text: markdownSource,
      },
    ],
  },
  {
    id: "avatar",
    name: "Avatar",
    desc: "中に書いた img を丸く切り抜く（プロフィール画像など）。img と alt は使う側が書く。画像はサンプルの代わり。",
    c: [["size", "seg", ["md", "sm", "lg"]]],
    r: (p) => (
      <mk-avatar size={p.size}>
        <img src={AVATAR_IMG} alt="サンプルの利用者" />
      </mk-avatar>
    ),
  },
  {
    id: "input",
    name: "Input",
    desc: "入力欄。フォーカスでアクセントの枠、エラーは ng 色。",
    c: [
      ["state", "seg", ["default", "error"]],
      ["label", "text", "リポジトリ名"],
    ],
    r: (p) => {
      const err = p.state === "error";
      return (
        <mk-field>
          <label for="demo-in">{p.label}</label>
          <mk-input>
            <input
              id="demo-in"
              type="text"
              value={err ? "owner/" : "owner/repo"}
              aria-invalid={when(err, "true")}
            />
          </mk-input>
          {err ? (
            <span slot="error">リポジトリ名が空です</span>
          ) : (
            <span slot="hint">owner/name の形で入れます</span>
          )}
        </mk-field>
      );
    },
  },
  {
    id: "textarea",
    name: "Textarea",
    desc: "複数行の入力欄。Input と同じ枠と状態を持つ。",
    c: [
      ["state", "seg", ["default", "error", "disabled"]],
      ["label", "text", "メモ"],
    ],
    r: (p) => (
      <mk-field>
        <label for="demo-ta">{p.label}</label>
        <mk-textarea>
          <textarea
            id="demo-ta"
            disabled={p.state === "disabled"}
            aria-invalid={when(p.state === "error", "true")}
          >
            {p.state === "error" ? "" : "ここに文章が入ります。"}
          </textarea>
        </mk-textarea>
        {p.state === "error" ? (
          <span slot="error">入力してください</span>
        ) : (
          <span slot="hint">500 文字まで入れられます</span>
        )}
      </mk-field>
    ),
  },
  {
    id: "select",
    name: "Select",
    desc: "選択肢から 1 つ選ぶ欄。中身はネイティブの select。",
    c: [
      ["state", "seg", ["default", "error", "disabled"]],
      ["label", "text", "並び順"],
    ],
    r: (p) => (
      <mk-field>
        <label for="demo-sel">{p.label}</label>
        <mk-select>
          <select
            id="demo-sel"
            disabled={p.state === "disabled"}
            aria-invalid={when(p.state === "error", "true")}
          >
            {["新しい順", "古い順", "名前順"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </mk-select>
        {p.state === "error" ? (
          <span slot="error">選んでください</span>
        ) : (
          <span slot="hint">一覧の並び順を変えます</span>
        )}
      </mk-field>
    ),
  },
  {
    id: "checkbox",
    name: "Checkbox",
    desc: "オン/オフのチェック。オンはアクセントの塗り。中身はネイティブの checkbox。一部だけ選ばれている状態は、スクリプトで indeterminate を立てると横線になる。",
    c: [
      ["checked", "seg", ["off", "on", "mixed"]],
      ["disabled", "seg", ["off", "on"]],
      ["label", "text", "通知を受け取る"],
    ],
    r: (p) => (
      <mk-checkbox>
        <input
          type="checkbox"
          id="demo-cb"
          checked={p.checked === "on"}
          data-indeterminate={p.checked === "mixed"}
          disabled={p.disabled === "on"}
        />
        <label for="demo-cb">{p.label}</label>
      </mk-checkbox>
    ),
  },
  {
    id: "radio",
    name: "Radio group",
    desc: "複数から 1 つを選ぶ。選択中はアクセント。中身はネイティブの radio。",
    c: [
      ["direction", "seg", ["column", "row"]],
      ["disabled", "seg", ["off", "on"]],
      ["legend", "text", "表示する件数"],
    ],
    r: (p) => (
      <mk-radio-group direction={p.direction}>
        <span slot="legend">{p.legend}</span>
        {["10 件", "20 件", "50 件"].map((o, i) => (
          <mk-radio key={o}>
            <input
              type="radio"
              name="demo-radio"
              id={`demo-r${i}`}
              checked={i === 0}
              disabled={p.disabled === "on"}
            />
            <label for={`demo-r${i}`}>{o}</label>
          </mk-radio>
        ))}
      </mk-radio-group>
    ),
  },
  {
    id: "switch",
    name: "Switch",
    desc: "すぐに反映される設定のオン/オフ。オンはアクセントのトラック。",
    c: [
      ["checked", "seg", ["off", "on"]],
      ["disabled", "seg", ["off", "on"]],
      ["label", "text", "自動で保存する"],
    ],
    r: (p) => (
      <mk-switch>
        <input
          type="checkbox"
          role="switch"
          id="demo-sw"
          checked={p.checked === "on"}
          disabled={p.disabled === "on"}
        />
        <label for="demo-sw">{p.label}</label>
      </mk-switch>
    ),
  },
];

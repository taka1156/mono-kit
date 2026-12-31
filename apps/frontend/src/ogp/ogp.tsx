// The OGP API sample page: fetches /api/ogp on the same site and shows each result with
// mk-link-card. The frame is rendered once with hono/jsx/dom (as in the catalog); the card list
// is rendered again whenever a result arrives. JSX escapes text and sets attributes, so nothing
// from a fetched page is read as HTML. The header and the side panel are the catalog's (app/shell.tsx).
import { render } from "hono/jsx/dom";
import "mono-kit/tokens.css";
import {
  MkButton,
  MkCallout,
  MkField,
  MkHeading,
  MkInput,
  MkLinkCard,
  MkLoading,
  MkTab,
  MkTabs,
  MkText,
} from "mono-kit/hono";
import { byId, detailElement } from "../app/dom.ts";
import { Bar, Nav, loadState, setupShell } from "../app/shell.tsx";
import "./ogp.css";

const API = "/api/ogp";
// Sample targets shown when the page opens.
const SAMPLES = [
  "https://hono-ja.pages.dev/",
  "https://lit.dev/",
  "https://vitejs.dev/",
  "https://www.youtube.com/watch?v=bfQvsLIPElI",
  "https://www.taka1156.site",
  "https://blog.taka1156.site/tag/go/",
  "https://zenn.dev/taka1156",
  "https://zenn.dev",
];
const WIDTHS: Array<[label: string, px: number]> = [
  ["PC", 1024],
  ["タブレット", 768],
  ["スマホ", 375],
];

type Ogp = {
  title: string;
  description: string;
  image: string;
  url: string;
  cardType: string;
};
type Result = { ok: true; ogp: Ogp } | { ok: false; message: string };

// A string field of the JSON answer (undefined when it is missing or not a string).
function textField(body: unknown, key: string): string | undefined {
  if (typeof body !== "object" || body === null) {
    return undefined;
  }
  const value: unknown = Object.getOwnPropertyDescriptor(body, key)?.value;
  return typeof value === "string" ? value : undefined;
}

// The answer of /api/ogp as an Ogp; undefined when a field is missing or not a string.
function toOgp(body: unknown): Ogp | undefined {
  const title = textField(body, "title");
  const description = textField(body, "description");
  const image = textField(body, "image");
  const url = textField(body, "url");
  const cardType = textField(body, "cardType");
  if (
    title === undefined ||
    description === undefined ||
    image === undefined ||
    url === undefined ||
    cardType === undefined
  ) {
    return undefined;
  }
  return { title, description, image, url, cardType };
}
type Item = { href: string; result?: Result };

async function fetchOgp(href: string): Promise<Result> {
  try {
    const res = await fetch(`${API}?url=${encodeURIComponent(href)}`);
    const body: unknown = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        message:
          textField(body, "message") ??
          textField(body, "error") ??
          String(res.status),
      };
    }
    const ogp = toOgp(body);
    return ogp ? { ok: true, ogp } : { ok: false, message: "invalid response" };
  } catch {
    return { ok: false, message: "network error" };
  }
}

const Card = ({ item }: { item: Item }) => {
  const r = item.result;
  if (!r) {
    return <MkLoading kind="skeleton"></MkLoading>;
  }
  if (!r.ok) {
    return (
      <MkCallout kind="warn">
        <span slot="title">取得できませんでした</span>
        {item.href}（{r.message}）
      </MkCallout>
    );
  }
  const { ogp } = r;
  return (
    <MkLinkCard href={ogp.url} layout="auto" cardType={ogp.cardType}>
      {ogp.image && <img slot="image" src={ogp.image} alt="" />}
      {ogp.title}
      <span slot="description">{ogp.description}</span>
      <span slot="url">{new URL(ogp.url).hostname}</span>
    </MkLinkCard>
  );
};

const Frame = () => (
  <>
    <Bar />
    <Nav />
    <main>
      <MkHeading variant="bar">
        <h1>OGP 取得 API のサンプル</h1>
      </MkHeading>
      <MkText>
        <code>{API}?url=…</code> で取った OGP の値を mk-link-card
        で表示します。部品は取得をせず、取得とカードの組み立てはこのページの
        script が行います。
      </MkText>
      <form id="form">
        <MkField>
          <label for="url">表示する URL</label>
          <MkInput>
            <input
              id="url"
              name="url"
              type="url"
              required
              placeholder="https://example.com/"
            />
          </MkInput>
        </MkField>
        <MkButton id="add" variant="primary">
          カードを追加
        </MkButton>
      </form>
      <div class="tabs">
        <MkTabs id="width" label="カードを並べる幅">
          {WIDTHS.map(([label, px], i) => (
            <MkTab key={label} selected={i === 0} data-w={String(px)}>
              {label}（{px}px）
            </MkTab>
          ))}
        </MkTabs>
      </div>
      <div id="cards"></div>
    </main>
  </>
);
render(<Frame />, document.body);
setupShell(loadState());

const $ = byId;
const cards = $("cards");
const items: Array<Item> = [];
const draw = () =>
  render(
    <>
      {items.map((item, i) => (
        <Card key={i} item={item} />
      ))}
    </>,
    cards,
  );

async function add(href: string) {
  const item: Item = { href };
  items.push(item);
  draw();
  item.result = await fetchOgp(href);
  draw();
}

const input = $<HTMLInputElement>("url");
const submit = () => {
  if (!input.reportValidity()) {
    return;
  }
  void add(input.value);
  input.value = "";
};
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  submit();
});
$("add").addEventListener("click", submit);
$("width").addEventListener("mk-change", (e) => {
  const tab = detailElement(e, "tab");
  if (tab) {
    cards.style.setProperty("--w", `${tab.dataset.w}px`);
  }
});

for (const href of SAMPLES) {
  void add(href);
}

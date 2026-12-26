// The token list: every custom property of mono-kit's tokens.css with its value as written and a
// sample of what it does. The list is read from the file itself (Vite's ?raw import), so it cannot
// drift from it. The sample kind follows the name: --space-*, --radius*, --text-*, --font / --mono;
// every other :root token is a color. The accent presets ([data-accent=…] blocks) are listed apart.
import source from "mono-kit/tokens.css?raw";
import "./token-list.css";

type Token = { name: string; value: string };
type Kind = "color" | "space" | "radius" | "text" | "font";

const css = source.replaceAll(/\/\*[\s\S]*?\*\//g, "");
const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(
  ([, sel, body]) => ({
    sel: sel.trim(),
    props: [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)].map(
      ([, name, value]) => ({
        name,
        value: value.trim(),
      }),
    ),
  }),
);
const tokens: Array<Token> = blocks
  .filter((b) => b.sel === ":root")
  .flatMap((b) => b.props);
const presets = blocks
  .map((b) => ({
    id: /^\[data-accent=([\w-]+)\]$/.exec(b.sel)?.[1],
    props: b.props,
  }))
  .filter((p): p is { id: string; props: Array<Token> } => !!p.id);

const kindOf = (name: string): Kind =>
  name.startsWith("--space-")
    ? "space"
    : name.startsWith("--radius")
      ? "radius"
      : name.startsWith("--text-")
        ? "text"
        : name === "--font" || name === "--mono"
          ? "font"
          : "color";
const GROUPS: Array<[Kind, string]> = [
  ["color", "色"],
  ["space", "余白"],
  ["radius", "角丸"],
  ["text", "文字サイズ"],
  ["font", "フォント"],
];
const TEXT = "あいうえお Aa 123";

const Sample = ({ kind, name }: { kind: Kind; name: string }) => {
  const v = `var(${name})`;
  if (kind === "color") {
    return <i class="tl-swatch" style={`background:${v}`}></i>;
  }
  if (kind === "space") {
    return <i class="tl-space" style={`width:${v}`}></i>;
  }
  if (kind === "radius") {
    return <i class="tl-radius" style={`border-radius:${v}`}></i>;
  }
  if (kind === "text") {
    return <span style={`font-size:${v}`}>{TEXT}</span>;
  }
  return <span style={`font-family:${v}`}>{TEXT}</span>;
};

// A value written as in the file, with a line-break opportunity after each comma and '('.
const Value = ({ v }: { v: string }) => (
  <code>
    {v.split(/(?<=[,(])/).flatMap((part, i) => (i ? [<wbr />, part] : [part]))}
  </code>
);

const Table = ({
  head,
  rows,
}: {
  head: Array<string>;
  rows: Array<Array<unknown>>;
}) => (
  <mk-table>
    <table>
      <thead>
        <tr>
          {head.map((h) => (
            <th>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr>
            {r.map((c) => (
              <td>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </mk-table>
);

export const TokenList = () => (
  <div class="tl">
    {GROUPS.map(([kind, label]) => {
      const list = tokens.filter((t) => kindOf(t.name) === kind);
      return list.length ? (
        <section>
          <mk-heading variant="under">
            <h2>{label}</h2>
          </mk-heading>
          <Table
            head={["トークン", "値", "見本"]}
            rows={list.map((t) => [
              <code>{t.name}</code>,
              <Value v={t.value} />,
              <Sample kind={kind} name={t.name} />,
            ])}
          />
        </section>
      ) : null;
    })}
    {presets.length ? (
      <section>
        <mk-heading variant="under">
          <h2>アクセントのプリセット（data-accent）</h2>
        </mk-heading>
        <Table
          head={["data-accent", ...presets[0].props.map((p) => p.name), "見本"]}
          rows={presets.map((p) => [
            <code>{p.id}</code>,
            ...p.props.map((t) => <Value v={t.value} />),
            <span class="tl-presets">
              {p.props.map((t) => (
                <i class="tl-swatch" style={`background:${t.value}`}></i>
              ))}
            </span>,
          ])}
        />
      </section>
    ) : null}
  </div>
);

// Turns the DOM that hono/jsx/dom built for a story back into the markup shown under the preview.
// The story is rendered into a detached element, so the components are never connected and
// nothing they reflect onto their own attributes leaks into the markup.
import { isElement } from "./dom.ts";

const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);
const SVG_NS = "http://www.w3.org/2000/svg";

const escText = (s: string) =>
  s.replaceAll(
    /[&<>]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] ?? c,
  );
const escAttr = (s: string) =>
  s.replaceAll(/[&"]/g, (c) => ({ "&": "&amp;", '"': "&quot;" })[c] ?? c);

function node(n: Node): string {
  if (n.nodeType === Node.TEXT_NODE) {
    return escText(n.textContent ?? "");
  }
  if (!isElement(n)) {
    return "";
  }
  const tag = n.localName;
  // Empty attributes are boolean attributes, written bare as in hand-written markup.
  const attrs = [...n.attributes]
    .map((a) =>
      a.value === "" ? ` ${a.name}` : ` ${a.name}="${escAttr(a.value)}"`,
    )
    .join("");
  if (VOID.has(tag)) {
    return `<${tag}${attrs}>`;
  }
  if (n.namespaceURI === SVG_NS && !n.hasChildNodes()) {
    return `<${tag}${attrs}/>`;
  }
  return `<${tag}${attrs}>${children(n)}</${tag}>`;
}

export function children(parent: Node): string {
  return [...parent.childNodes].map(node).join("");
}

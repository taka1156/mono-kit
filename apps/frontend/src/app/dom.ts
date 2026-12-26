// DOM helpers for the catalog pages, written without `instanceof` and type assertions
// (the lint config bans both). The checks look at nodeType, the namespace and localName.

const HTML_NS = "http://www.w3.org/1999/xhtml";

export const isNode = (v: unknown): v is Node =>
  typeof v === "object" &&
  v !== null &&
  "nodeType" in v &&
  typeof v.nodeType === "number";

export const isElement = (v: unknown): v is Element =>
  isNode(v) && v.nodeType === Node.ELEMENT_NODE;

export const isHTMLElement = (v: unknown): v is HTMLElement =>
  isElement(v) && v.namespaceURI === HTML_NS;

/** An HTML element with this tag name. */
export const isTag = <K extends keyof HTMLElementTagNameMap>(
  v: unknown,
  tag: K,
): v is HTMLElementTagNameMap[K] => isHTMLElement(v) && v.localName === tag;

/** The element with this id; the pages write every id they look up, so a missing one is a bug. */
export const byId = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const el = document.querySelector<T>(`#${CSS.escape(id)}`);
  if (!el) {
    throw new Error(`#${id} not found`);
  }
  return el;
};

// A field of a CustomEvent's detail, read as an own property (detail is a plain object).
function detailField(e: Event, key: string): { value: unknown } | undefined {
  const detail: unknown = "detail" in e ? e.detail : undefined;
  if (typeof detail !== "object" || detail === null) {
    return undefined;
  }
  const field = Object.getOwnPropertyDescriptor(detail, key);
  return field && { value: field.value };
}

/** A string field of a CustomEvent's detail (undefined when it is missing or not a string). */
export const detailString = (e: Event, key: string): string | undefined => {
  const value = detailField(e, key)?.value;
  return typeof value === "string" ? value : undefined;
};

/** An HTML element in a CustomEvent's detail (undefined when it is missing or not one). */
export const detailElement = (
  e: Event,
  key: string,
): HTMLElement | undefined => {
  const value = detailField(e, key)?.value;
  return isHTMLElement(value) ? value : undefined;
};

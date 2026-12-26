// Type guards for DOM values, written without `instanceof` (the lint config bans it).
// They look at nodeType, the namespace and localName, which is what instanceof answers for
// the elements and nodes used here.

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

/** An HTML element with this tag name (a built-in one, or a custom element). */
export const isTag = <K extends keyof HTMLElementTagNameMap>(
  v: unknown,
  tag: K,
): v is HTMLElementTagNameMap[K] => isHTMLElement(v) && v.localName === tag;

export const isDocument = (v: unknown): v is Document =>
  isNode(v) && v.nodeType === Node.DOCUMENT_NODE;

export const isShadowRoot = (v: unknown): v is ShadowRoot =>
  isNode(v) && v.nodeType === Node.DOCUMENT_FRAGMENT_NODE && "host" in v;

/** The nodes assigned to the slot that fired a slotchange event (none for any other target). */
export const slotNodes = (e: Event): Array<Node> =>
  isTag(e.target, "slot") ? e.target.assignedNodes() : [];

/** The elements assigned to the slot that fired a slotchange event (none for any other target). */
export const slotElements = (e: Event): Array<Element> =>
  isTag(e.target, "slot") ? e.target.assignedElements() : [];

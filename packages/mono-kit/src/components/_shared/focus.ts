import { isHTMLElement, isShadowRoot } from "./guards";

// The element that has focus, looking inside shadow roots.
export function activeElement(): HTMLElement | null {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) {
    el = el.shadowRoot.activeElement;
  }
  return isHTMLElement(el) ? el : null;
}

// Whether el is inside host, its light DOM or any shadow root below it.
export function containsDeep(host: Element, el: Node | null): boolean {
  for (let n = el; n;) {
    if (n === host) {
      return true;
    }
    const root = n.getRootNode();
    n = n.parentNode ?? (isShadowRoot(root) ? root.host : null);
  }
  return false;
}

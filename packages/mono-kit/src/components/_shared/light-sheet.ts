import type { CSSResult } from "lit";
import { isDocument, isShadowRoot } from "./guards";

// Some components style elements that the consumer writes in the light DOM below them
// (a table's cells, a details' summary). Shadow styles cannot reach those, so the sheet is
// added once to the document (or the shadow root) that holds the component. Every selector
// in such a sheet starts at the component's tag, so it touches nothing else.
const sheets = new WeakMap<CSSResult, CSSStyleSheet>();

export function adoptLightSheet(host: Element, styles: CSSResult): void {
  const root = host.getRootNode();
  if (!(isDocument(root) || isShadowRoot(root))) {
    return;
  }
  let sheet = sheets.get(styles);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(styles.cssText);
    sheets.set(styles, sheet);
  }
  if (!root.adoptedStyleSheets.includes(sheet)) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }
}

import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { codeColors } from "../_shared/code-colors";
import { defineElement } from "../_shared/define";
import { slotNodes } from "../_shared/guards";

/**
 * A code block. The code goes inside as text; wrap tokens in <span class="k"> (keyword,
 * accent), <span class="s"> (string, between the text color and gray) or <span class="m"> (comment, muted).
 * Shiki's inline output (codeToHtml with structure: 'inline' and createCssVariablesTheme with
 * variablePrefix: '--code-') can go inside as it is: the colors are the --code-* variables
 * set on the host. Anything with slot="header" (a file name, a copy button) goes in a header row.
 */
export class MkCode extends LitElement {
  static properties = { _header: { state: true } };
  static styles = [
    base,
    css`
      :host {
        ${codeColors}
      }
      .code {
        width: min(100%, 560px);
        border-radius: var(--radius-md);
        overflow: hidden;
        border: 1px solid var(--line);
        background: var(--code-background);
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--space-2) var(--space-4);
        border-bottom: 1px solid var(--line);
        font: 500 var(--text-xs) var(--mono);
        color: var(--fg-2);
      }
      pre {
        margin: 0;
        padding: var(--space-4) var(--space-4);
        font: var(--text-sm) / 1.6 var(--mono);
        color: var(--code-foreground);
        overflow-x: auto;
      }
      ::slotted(.k) {
        color: var(--code-token-keyword);
      }
      ::slotted(.s) {
        color: var(--code-token-string);
      }
      ::slotted(.m) {
        color: var(--code-token-comment);
      }
    `,
  ];

  declare _header: boolean;

  constructor() {
    super();
    this._header = false;
  }

  render() {
    return html`<div part="code" class="code"
      ><header part="header" ?hidden=${!this._header}
        ><slot name="header" @slotchange=${this.onHeader}></slot></header
      ><pre part="pre"><slot></slot></pre
    ></div>`;
  }

  private onHeader(e: Event): void {
    this._header = slotNodes(e).length > 0;
  }
}

defineElement("mk-code", MkCode);

declare global {
  interface HTMLElementTagNameMap {
    "mk-code": MkCode;
  }
}

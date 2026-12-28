import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/** A paragraph of body text. tone="muted" for secondary text; <strong> inside uses the accent. */
export class MkText extends LitElement {
  static properties = { tone: { reflect: true } };

  static styles = [
    base,
    css`
      p {
        margin: 0;
        max-width: 60ch;
        color: var(--t-fg, inherit);
      }
      :host([tone='muted']) {
        --t-fg: var(--fg-2);
      }
      ::slotted(strong) {
        color: var(--accent);
      }
    `,
  ];

  declare tone: "default" | "muted";

  constructor() {
    super();
    this.tone = "default";
  }

  render() {
    return html`<p part="text"><slot></slot></p>`;
  }
}

defineElement("mk-text", MkText);

declare global {
  interface HTMLElementTagNameMap {
    "mk-text": MkText;
  }
}

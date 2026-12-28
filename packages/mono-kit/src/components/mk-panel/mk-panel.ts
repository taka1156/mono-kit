import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * A framed section with a header. variant="accent" adds an accent line on top.
 * <mk-panel><span slot="header">Title</span><mk-pill slot="header">…</mk-pill>Body</mk-panel>
 */
export class MkPanel extends LitElement {
  static properties = { variant: { reflect: true } };

  static styles = [
    base,
    css`
      section {
        width: min(100%, 340px);
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        overflow: hidden;
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--space-3);
        padding: var(--space-3) var(--space-4);
        border-bottom: 1px solid var(--line);
        font-weight: 700;
      }
      :host([variant='accent']) header {
        border-top: 3px solid var(--accent);
      }
      .body {
        padding: var(--space-4);
        display: grid;
        gap: var(--space-4);
      }
    `,
  ];

  declare variant: "plain" | "accent";

  constructor() {
    super();
    this.variant = "plain";
  }

  render() {
    return html`<section part="panel"
      ><header part="header"><slot name="header"></slot></header
      ><div part="body" class="body"><slot></slot></div
    ></section>`;
  }
}

defineElement("mk-panel", MkPanel);

declare global {
  interface HTMLElementTagNameMap {
    "mk-panel": MkPanel;
  }
}

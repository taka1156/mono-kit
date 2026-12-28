import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { slotNodes } from "../_shared/guards";

/**
 * A link. <mk-link href="https://example.com/">Text</mk-link>
 * An icon goes in slot="icon", before the text. With an icon and no text the link is a square
 * icon button (an icon link, such as a profile on another service); give it label="…" (its
 * accessible name, also shown as a tooltip).
 */
export class MkLink extends LitElement {
  static properties = {
    href: {},
    target: {},
    rel: {},
    label: {},
    _iconOnly: { state: true },
  };
  static styles = [
    base,
    css`
      a {
        color: var(--accent);
        text-decoration: underline;
        text-underline-offset: 3px;
        text-decoration-thickness: 1px;
      }
      a:hover {
        text-decoration-thickness: 2px;
      }
      ::slotted(svg) {
        width: 1em;
        height: 1em;
        margin-right: var(--space-2);
        vertical-align: -0.125em;
      }
      a.square {
        display: inline-grid;
        place-items: center;
        width: 40px;
        height: 40px;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--surface);
        color: var(--fg-2);
        text-decoration: none;
        vertical-align: middle;
      }
      a.square:hover {
        border-color: var(--accent);
        color: var(--accent);
      }
      a.square ::slotted(svg) {
        width: 20px;
        height: 20px;
        margin: 0;
      }
    `,
  ];

  declare href?: string;
  declare target?: string;
  declare rel?: string;
  declare label?: string;
  declare _iconOnly: boolean;

  private icon = false;
  private text = false;

  constructor() {
    super();
    this._iconOnly = false;
  }

  private onIcon(e: Event): void {
    this.icon = slotNodes(e).length > 0;
    this._iconOnly = this.icon && !this.text;
  }

  private onText(e: Event): void {
    this.text = slotNodes(e).some(
      (n) =>
        n.nodeType !== Node.TEXT_NODE || (n.textContent ?? "").trim() !== "",
    );
    this._iconOnly = this.icon && !this.text;
  }

  render() {
    return html`<a
      part="link"
      class=${this._iconOnly ? "square" : ""}
      href=${ifDefined(this.href)}
      target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel)}
      aria-label=${ifDefined(this._iconOnly ? this.label : undefined)}
      title=${ifDefined(this._iconOnly ? this.label : undefined)}
      ><slot name="icon" @slotchange=${this.onIcon}></slot><slot @slotchange=${this.onText}></slot
    ></a>`;
  }
}

defineElement("mk-link", MkLink);

declare global {
  interface HTMLElementTagNameMap {
    "mk-link": MkLink;
  }
}

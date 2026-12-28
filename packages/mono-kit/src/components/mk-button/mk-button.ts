import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { slotNodes } from "../_shared/guards";

/**
 * A button for actions. <mk-button variant="primary" size="md">Label</mk-button>
 * An icon goes in slot="icon", before the label. With an icon and no label text the button is
 * square; give it label="…" (its accessible name). loading shows a spinner, sets aria-busy and
 * ignores clicks while it lasts; deciding when it loads is the consumer's job.
 * Focusing the element focuses its button, and aria-expanded / aria-haspopup set on the
 * element are passed to the button, so it can be the trigger of mk-popover or mk-dropdown.
 */
export class MkButton extends LitElement {
  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static properties = {
    variant: { reflect: true },
    size: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    label: {},
    _iconOnly: { state: true },
    expanded: { attribute: "aria-expanded" },
    haspopup: { attribute: "aria-haspopup" },
  };

  static styles = [
    base,
    css`
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-2);
        min-height: var(--b-h);
        padding: 0 var(--b-px);
        border-radius: var(--radius-sm);
        border: 1px solid var(--b-line);
        background: var(--b-bg);
        color: var(--b-fg);
        font-size: var(--b-fs, inherit);
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s, color 0.15s, border-color 0.15s;
      }
      button:hover {
        background: var(--b-bg-h, var(--b-bg));
        color: var(--b-fg-h, var(--b-fg));
        border-color: var(--b-line-h, var(--b-line));
      }
      button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      button.square {
        width: var(--b-h);
        padding: 0;
      }
      button[aria-busy='true'] {
        cursor: progress;
      }
      .spin {
        width: 1em;
        height: 1em;
        border-radius: var(--radius-full);
        border: 2px solid currentColor;
        border-right-color: transparent;
        animation: sp 0.8s linear infinite;
      }
      @keyframes sp {
        to {
          transform: rotate(360deg);
        }
      }
      ::slotted(svg) {
        flex: 0 0 auto;
      }
      @media (prefers-reduced-motion: reduce) {
        button {
          transition: none;
        }
        .spin {
          animation: none;
        }
      }
      :host([variant='primary']) {
        --b-bg: var(--accent);
        --b-fg: var(--on-accent);
        --b-line: transparent;
        --b-bg-h: color-mix(in srgb, var(--accent) 85%, var(--fg));
      }
      :host([variant='secondary']) {
        --b-bg: var(--surface);
        --b-fg: var(--fg);
        --b-line: var(--line);
        --b-fg-h: var(--accent);
        --b-line-h: var(--accent);
      }
      :host([variant='ghost']) {
        --b-bg: none;
        --b-fg: var(--accent);
        --b-line: transparent;
        --b-bg-h: var(--accent-soft);
      }
      :host([variant='danger']) {
        --b-bg: var(--ng);
        --b-fg: var(--on-ng);
        --b-line: transparent;
      }
      :host([size='sm']) {
        --b-h: 32px;
        --b-px: var(--space-3);
        --b-fs: var(--text-sm);
      }
      :host([size='md']) {
        --b-h: 40px;
        --b-px: var(--space-5);
      }
      :host([size='lg']) {
        --b-h: 48px;
        --b-px: var(--space-6);
        --b-fs: var(--text-md);
      }
    `,
  ];

  declare variant: "primary" | "secondary" | "ghost" | "danger";
  declare size: "sm" | "md" | "lg";
  declare disabled: boolean;
  declare loading: boolean;
  declare label?: string;
  declare _iconOnly: boolean;
  declare expanded?: string;
  declare haspopup?: string;

  constructor() {
    super();
    this.variant = "primary";
    this.size = "md";
    this.disabled = false;
    this.loading = false;
    this._iconOnly = false;
  }

  private icon = false;
  private text = false;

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

  // While loading, the click goes no further than the button.
  private onClick(e: Event): void {
    if (this.loading) {
      e.stopPropagation();
    }
  }

  render() {
    return html`<button
      part="button"
      type="button"
      class=${this._iconOnly ? "square" : ""}
      ?disabled=${this.disabled}
      aria-label=${ifDefined(this.label)}
      aria-busy=${ifDefined(this.loading ? "true" : undefined)}
      aria-expanded=${ifDefined(this.expanded)}
      aria-haspopup=${ifDefined(this.haspopup)}
      @click=${this.onClick}
    >${this.loading ? html`<span part="spinner" class="spin" aria-hidden="true"></span>` : ""}<slot
        name="icon"
        ?hidden=${this.loading}
        @slotchange=${this.onIcon}
      ></slot><slot @slotchange=${this.onText}></slot></button>`;
  }
}

defineElement("mk-button", MkButton);

declare global {
  interface HTMLElementTagNameMap {
    "mk-button": MkButton;
  }
}

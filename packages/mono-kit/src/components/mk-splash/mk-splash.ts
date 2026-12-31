import { LitElement, css, html } from "lit";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { adoptLightSheet } from "../_shared/light-sheet";

// A <picture> puts its <img> one level down, out of reach of ::slotted(), so this sheet is
// added to the document (see adoptLightSheet): the picture takes no box and its img is
// contained like a slotted img.
const pictureStyles = css`
  mk-splash > picture {
    display: contents;
  }
  mk-splash > picture > img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
`;

export type MkSplashEvents = {
  "mk-close": { reason: "method" };
};

/**
 * A splash screen: a full-viewport overlay with the page background that centers what goes
 * inside (an img, picture or svg, such as an animated logo) and fits it in the viewport.
 * The image's own alt text is its accessible name.
 * <mk-splash open><img src="https://example.com/logo.svg" alt="Name"></mk-splash>
 * Show it with the open attribute and hide it with close(): close() plays a short exit (fades
 * out while scaling up), then removes open and fires `mk-close` with { reason: 'method' }.
 * Under prefers-reduced-motion it closes at once. Whether and when to show or close it (a timer,
 * the first visit, the page having loaded) is the consumer's job.
 */
export class MkSplash extends LitElement {
  static events = ["mk-close"] as const;
  declare static readonly eventTypes: MkSplashEvents;

  static properties = {
    open: { type: Boolean, reflect: true },
    _closing: { state: true },
  };

  static styles = [
    base,
    css`
      .splash {
        position: fixed;
        z-index: 1000;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--bg);
        color: var(--fg);
        overflow: hidden;
      }
      ::slotted(*) {
        max-width: 100%;
        max-height: 100%;
      }
      ::slotted(img) {
        object-fit: contain;
      }
      .out {
        pointer-events: none;
        animation: out 0.35s ease-in forwards;
      }
      @keyframes out {
        from {
          opacity: 1;
          transform: scale(1);
        }
        to {
          opacity: 0;
          transform: scale(5);
        }
      }
    `,
  ];

  declare open: boolean;
  declare _closing: boolean;

  constructor() {
    super();
    this.open = false;
    this._closing = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    adoptLightSheet(this, pictureStyles);
  }

  /** Plays the exit, then closes the splash and fires mk-close. Does nothing when not open. */
  close(): void {
    if (!this.open || this._closing) {
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.done();
    } else {
      this._closing = true;
    }
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    // Closed from outside (open removed) while the exit was playing: drop the exit, no event.
    if (changed.has("open") && !this.open) {
      this._closing = false;
    }
  }

  private done(): void {
    this._closing = false;
    this.open = false;
    emit(this, MkSplash, "mk-close", { reason: "method" });
  }

  // The exit has ended (or was cut short, e.g. by display: none). Ignores the animations of
  // the slotted content, whose events also pass through here.
  private onEnd(e: Event): void {
    if (e.target === e.currentTarget && this._closing) {
      this.done();
    }
  }

  render() {
    return html`<div part="splash" class=${this._closing ? "splash out" : "splash"} ?hidden=${!this.open}
      @animationend=${this.onEnd} @animationcancel=${this.onEnd}><slot></slot></div>`;
  }
}

defineElement("mk-splash", MkSplash);

declare global {
  interface HTMLElementTagNameMap {
    "mk-splash": MkSplash;
  }
}

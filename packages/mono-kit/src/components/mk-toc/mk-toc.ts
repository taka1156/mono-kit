import { LitElement, css, html } from "lit";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";

export type MkTocEvents = {
  "mk-change": { href: string };
};

/**
 * A table of contents for the headings of the page.
 * <mk-toc label="Contents"><a href="#intro">Intro</a><a href="#setup" data-level="3">Setup</a></mk-toc>
 * Put links to the headings' ids inside; data-level="3" indents a link one step. While the page
 * scrolls, the link of the last heading that has passed the offset line (px from the top of the
 * viewport, for a sticky header) gets aria-current="location" and mk-change fires with its href
 * (also when the first one is set).
 * Where to place it (beside the text, in a drawer or sheet) is the consumer's job.
 */
export class MkToc extends LitElement {
  static events = ["mk-change"] as const;
  declare static readonly eventTypes: MkTocEvents;
  static properties = { label: {}, offset: { type: Number } };

  static styles = [
    base,
    css`
      nav {
        display: grid;
        gap: var(--space-1);
        width: min(100%, 280px);
      }
      ::slotted(a) {
        display: flex;
        align-items: center;
        min-height: 36px;
        padding: var(--space-2) var(--space-4);
        border-left: 2px solid var(--line);
        color: var(--fg-2);
        font-size: var(--text-sm);
        line-height: 1.5;
        text-decoration: none;
      }
      ::slotted(a[data-level='3']) {
        padding-left: var(--space-6);
      }
      ::slotted(a:hover) {
        color: var(--accent);
      }
      /* The links stay in the light DOM, where the base focus rule does not reach. */
      ::slotted(a:focus-visible) {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }
      ::slotted(a[aria-current='location']) {
        border-left-color: var(--accent);
        background: var(--accent-soft);
        color: var(--accent);
      }
    `,
  ];

  declare label: string;
  declare offset: number;

  private current = "";
  private frame = 0;
  private readonly onScroll = (): void => {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.track());
  };

  constructor() {
    super();
    this.label = "Contents";
    this.offset = 0;
  }

  connectedCallback(): void {
    super.connectedCallback();
    addEventListener("scroll", this.onScroll, { passive: true });
    addEventListener("resize", this.onScroll, { passive: true });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    removeEventListener("scroll", this.onScroll);
    removeEventListener("resize", this.onScroll);
    cancelAnimationFrame(this.frame);
  }

  private links(): Array<HTMLAnchorElement> {
    return [
      ...this.querySelectorAll<HTMLAnchorElement>(':scope > a[href^="#"]'),
    ];
  }

  private track(): void {
    const links = this.links();
    const pairs = links
      .map((a) => ({
        a,
        el: document.getElementById(decodeURIComponent(a.hash.slice(1))),
      }))
      .filter(
        (p): p is { a: HTMLAnchorElement; el: HTMLElement } => p.el !== null,
      );
    if (pairs.length === 0) {
      return;
    }
    const line = (this.offset || 0) + 1;
    const passed = pairs.filter(
      (p) => p.el.getBoundingClientRect().top <= line,
    );
    const cur = (passed.at(-1) ?? pairs[0]).a;
    for (const a of links) {
      if (a === cur) {
        a.setAttribute("aria-current", "location");
      } else if (a.getAttribute("aria-current") === "location") {
        a.removeAttribute("aria-current");
      }
    }
    const href = cur.getAttribute("href") ?? "";
    if (href !== this.current) {
      this.current = href;
      emit(this, MkToc, "mk-change", { href });
    }
  }

  render() {
    return html`<nav part="toc" aria-label=${this.label}><slot @slotchange=${this.onScroll}></slot></nav>`;
  }
}

defineElement("mk-toc", MkToc);

declare global {
  interface HTMLElementTagNameMap {
    "mk-toc": MkToc;
  }
}

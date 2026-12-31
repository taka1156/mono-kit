import { LitElement, css, html, svg } from "lit";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";

const sun = svg`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`;
const moon = svg`<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>`;

export type MkThemeToggleEvents = {
  "mk-change": { theme: "light" | "dark" };
};

/**
 * A button that switches dark and light. It shows a sun while theme="dark" and a moon
 * otherwise. A click flips its own theme and fires `mk-change` with { theme } (the new
 * value); switching the page (data-theme on <html>) is the consumer's job.
 * label is the button's accessible name.
 */
export class MkThemeToggle extends LitElement {
  static events = ["mk-change"] as const;
  declare static readonly eventTypes: MkThemeToggleEvents;

  static properties = { theme: { reflect: true }, label: {} };
  static styles = [
    base,
    css`
      button {
        width: 40px;
        height: 40px;
        border-radius: var(--radius-full);
        border: 1px solid var(--line);
        background: var(--surface);
        cursor: pointer;
        display: grid;
        place-items: center;
        color: var(--fg);
      }
      button:hover {
        border-color: var(--accent);
        color: var(--accent);
      }
    `,
  ];

  declare theme: "light" | "dark";
  declare label: string;

  constructor() {
    super();
    this.theme = "light";
    this.label = "Toggle dark mode";
  }

  private onClick(): void {
    this.theme = this.theme === "dark" ? "light" : "dark";
    emit(this, MkThemeToggle, "mk-change", { theme: this.theme });
  }

  render() {
    return html`<button
      part="button"
      type="button"
      aria-label=${this.label}
      @click=${this.onClick}
    ><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${this.theme === "dark" ? sun : moon}</svg></button>`;
  }
}

defineElement("mk-theme-toggle", MkThemeToggle);

declare global {
  interface HTMLElementTagNameMap {
    "mk-theme-toggle": MkThemeToggle;
  }
}

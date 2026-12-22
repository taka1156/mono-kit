import { LitElement, css, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { base, emit } from '../_shared/base';

/**
 * Tabs to switch between views. variant="pill" fills the selected tab with the accent.
 * <mk-tabs label="Views"><mk-tab selected>One</mk-tab><mk-tab>Two</mk-tab></mk-tabs>
 * Clicking a tab selects it and fires `mk-change` with { index, tab }.
 */
export class MkTabs extends LitElement {
  static properties = { label: {} };
  static styles = [
    base,
    css`
      div {
        display: inline-flex;
        gap: var(--space-1);
        padding: var(--space-2);
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
      }
      :host([variant='pill']) {
        --tab-on-bg: var(--accent);
        --tab-on-fg: var(--on-accent);
        --tab-on-shadow: none;
      }
    `,
  ];

  declare label?: string;

  private tabs(): MkTab[] {
    return [...this.querySelectorAll<MkTab>(':scope > mk-tab')];
  }

  private onClick(e: MouseEvent): void {
    const tab = e.composedPath().find((n): n is MkTab => n instanceof MkTab);
    if (!tab || tab.parentElement !== this || tab.selected) return;
    const tabs = this.tabs();
    for (const t of tabs) t.selected = t === tab;
    emit(this, 'mk-change', { index: tabs.indexOf(tab), tab });
  }

  render() {
    return html`<div
      part="tablist"
      role="tablist"
      aria-label=${ifDefined(this.label)}
      @click=${this.onClick}
    ><slot></slot></div>`;
  }
}

/** One tab inside mk-tabs. The selected attribute marks the current tab. */
export class MkTab extends LitElement {
  static properties = { selected: { type: Boolean, reflect: true } };
  static styles = [
    base,
    css`
      button {
        min-height: 36px;
        padding: 0 var(--space-4);
        border: 0;
        border-radius: var(--radius-sm);
        background: none;
        cursor: pointer;
        color: var(--fg-2);
        font: 600 var(--text-sm) var(--mono);
      }
      button:hover {
        color: var(--accent);
      }
      button[aria-selected='true'] {
        background: var(--tab-on-bg, var(--chip));
        color: var(--tab-on-fg, var(--accent));
        box-shadow: var(--tab-on-shadow, inset 0 -2px 0 var(--accent));
      }
    `,
  ];

  declare selected: boolean;

  constructor() {
    super();
    this.selected = false;
  }

  render() {
    return html`<button
      part="tab"
      type="button"
      role="tab"
      aria-selected=${this.selected ? 'true' : 'false'}
    ><slot></slot></button>`;
  }
}

customElements.define('mk-tabs', MkTabs);
customElements.define('mk-tab', MkTab);

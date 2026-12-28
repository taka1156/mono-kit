import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * Groups mk-radio options under a legend. direction: column (default) or row.
 * <mk-radio-group direction="row"><span slot="legend">Legend</span><mk-radio>…</mk-radio></mk-radio-group>
 * To disable the group, disable each input.
 */
export class MkRadioGroup extends LitElement {
  static properties = { direction: { reflect: true } };

  static styles = [
    base,
    css`
      fieldset {
        display: grid;
        gap: var(--space-1);
        margin: 0;
        padding: 0;
        border: 0;
      }
      legend {
        padding: 0;
        margin-bottom: var(--space-2);
        font-size: var(--text-sm);
        color: var(--fg-2);
      }
      :host([direction='row']) fieldset {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2) var(--space-5);
      }
      :host([direction='row']) legend {
        flex: 1 1 100%;
      }
    `,
  ];

  declare direction: "column" | "row";

  constructor() {
    super();
    this.direction = "column";
  }

  render() {
    return html`<fieldset part="group"><legend part="legend"><slot name="legend"></slot></legend><slot></slot></fieldset>`;
  }
}

defineElement("mk-radio-group", MkRadioGroup);

declare global {
  interface HTMLElementTagNameMap {
    "mk-radio-group": MkRadioGroup;
  }
}

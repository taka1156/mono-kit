import { css, html } from "lit";
import { MkChoice } from "../_shared/choice";
import { defineElement } from "../_shared/define";

/**
 * A checkbox. Put the native input and its label inside:
 * <mk-checkbox><input type="checkbox" id="a"><label for="a">Label</label></mk-checkbox>
 * Setting the input's indeterminate (from script; it has no attribute) draws a dash, as for
 * "some of these are checked".
 */
export class MkCheckbox extends MkChoice {
  static styles = [
    ...MkChoice.styles,
    css`
      .box {
        flex: 0 0 20px;
        width: 20px;
        height: 20px;
        display: grid;
        place-items: center;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--surface);
        transition: background 0.15s, border-color 0.15s;
      }
      .box::after {
        content: '';
        width: 10px;
        height: 6px;
        border-left: 2px solid var(--on-accent);
        border-bottom: 2px solid var(--on-accent);
        transform: translateY(-1px) rotate(-45deg);
        opacity: 0;
      }
      .row:hover .box {
        border-color: var(--accent);
      }
      .box.on {
        background: var(--accent);
        border-color: var(--accent);
      }
      .box.on::after {
        opacity: 1;
      }
      .box.mixed {
        background: var(--accent);
        border-color: var(--accent);
      }
      .box.mixed::after {
        width: 10px;
        height: 0;
        border-left: 0;
        border-bottom: 2px solid var(--on-accent);
        transform: none;
        opacity: 1;
      }
      @media (prefers-reduced-motion: reduce) {
        .box {
          transition: none;
        }
      }
    `,
  ];

  protected box() {
    return html`<span part="box" class=${this.state("box")} aria-hidden="true"></span>`;
  }
}

defineElement("mk-checkbox", MkCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    "mk-checkbox": MkCheckbox;
  }
}

import { css, html } from "lit";
import { MkChoice } from "../_shared/choice";
import { defineElement } from "../_shared/define";

/**
 * One radio option. Put the native input and its label inside:
 * <mk-radio><input type="radio" name="n" id="a"><label for="a">Label</label></mk-radio>
 * Group several with mk-radio-group.
 */
export class MkRadio extends MkChoice {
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
        border-radius: var(--radius-full);
        background: var(--surface);
        transition: background 0.15s, border-color 0.15s;
      }
      .box::after {
        content: '';
        width: 8px;
        height: 8px;
        border-radius: var(--radius-full);
        background: var(--on-accent);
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

defineElement("mk-radio", MkRadio);

declare global {
  interface HTMLElementTagNameMap {
    "mk-radio": MkRadio;
  }
}

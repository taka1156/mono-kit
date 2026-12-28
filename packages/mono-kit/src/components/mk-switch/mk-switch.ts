import { css, html } from "lit";
import { MkChoice } from "../_shared/choice";
import { defineElement } from "../_shared/define";

/**
 * An on/off switch for a setting that applies at once. Put the native input and its label inside:
 * <mk-switch><input type="checkbox" role="switch" id="a"><label for="a">Label</label></mk-switch>
 */
export class MkSwitch extends MkChoice {
  static styles = [
    ...MkChoice.styles,
    css`
      .track {
        position: relative;
        flex: 0 0 40px;
        width: 40px;
        height: 24px;
        border-radius: var(--radius-full);
        border: 1px solid var(--line);
        background: var(--chip);
        transition: background 0.15s, border-color 0.15s;
      }
      .track::after {
        content: '';
        position: absolute;
        top: 3px;
        left: 3px;
        width: 16px;
        height: 16px;
        border-radius: var(--radius-full);
        background: var(--fg-2);
        transition: transform 0.15s, background 0.15s;
      }
      .row:hover .track {
        border-color: var(--accent);
      }
      .track.on {
        background: var(--accent);
        border-color: var(--accent);
      }
      .track.on::after {
        background: var(--on-accent);
        transform: translateX(16px);
      }
      @media (prefers-reduced-motion: reduce) {
        .track,
        .track::after {
          transition: none;
        }
      }
    `,
  ];

  protected box() {
    return html`<span part="track" class=${this.state("track")} aria-hidden="true"></span>`;
  }
}

defineElement("mk-switch", MkSwitch);

declare global {
  interface HTMLElementTagNameMap {
    "mk-switch": MkSwitch;
  }
}

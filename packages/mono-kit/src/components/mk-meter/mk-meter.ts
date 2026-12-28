import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { slotNodes } from "../_shared/guards";

/**
 * A usage bar. tone="auto" turns warn at 80% and danger at 95%; tone="accent" stays accent.
 * <mk-meter value="42" max="60" unit="h">Label<span slot="legend">Legend</span></mk-meter>
 */
export class MkMeter extends LitElement {
  static properties = {
    value: { type: Number },
    max: { type: Number },
    unit: {},
    tone: {},
    _legend: { state: true },
  };

  static styles = [
    base,
    css`
      .meter {
        width: min(100%, 360px);
        display: grid;
        gap: var(--space-2);
      }
      .top {
        display: flex;
        justify-content: space-between;
        font-size: var(--text-sm);
      }
      .value {
        font-family: var(--mono);
        color: var(--fg-2);
      }
      .track {
        height: 10px;
        border-radius: var(--radius-full);
        background: var(--chip);
        overflow: hidden;
      }
      .fill {
        height: 100%;
        border-radius: inherit;
        background: var(--mc, var(--accent));
        transition: width 0.3s;
      }
      .legend {
        font-size: var(--text-xs);
        color: var(--fg-2);
      }
      @media (prefers-reduced-motion: reduce) {
        .fill {
          transition: none;
        }
      }
    `,
  ];

  declare value: number;
  declare max: number;
  declare unit: string;
  declare tone: "auto" | "accent";
  declare _legend: boolean;

  constructor() {
    super();
    this.value = 0;
    this.max = 100;
    this.unit = "";
    this.tone = "auto";
    this._legend = false;
  }

  render() {
    const v = Math.max(0, this.value || 0);
    const m = Math.max(1, this.max || 1);
    const pc = Math.min(100, (v / m) * 100);
    const mc =
      this.tone === "auto" && pc >= 95
        ? "var(--ng)"
        : this.tone === "auto" && pc >= 80
          ? "var(--warn)"
          : "var(--accent)";
    return html`<div part="meter" class="meter"
      ><div class="top"
        ><span part="label"><slot></slot></span><span part="value" class="value">${v} / ${m}${this.unit}</span></div
      ><div
        part="track"
        class="track"
        role="progressbar"
        aria-valuenow=${Math.round(pc)}
        aria-valuemin="0"
        aria-valuemax="100"
        ><div part="fill" class="fill" style="width:${pc}%;--mc:${mc}"></div></div
      ><div part="legend" class="legend" ?hidden=${!this._legend}
        ><slot name="legend" @slotchange=${this.onLegend}></slot></div
    ></div>`;
  }

  private onLegend(e: Event): void {
    this._legend = slotNodes(e).length > 0;
  }
}

defineElement("mk-meter", MkMeter);

declare global {
  interface HTMLElementTagNameMap {
    "mk-meter": MkMeter;
  }
}

import { LitElement, css, html } from "lit";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { isTag } from "../_shared/guards";

export type MkSeekEvents = {
  "mk-input": { value: number };
  "mk-change": { value: number };
};

/**
 * A seek bar on a native range input, like a video player's: click or drag it to jump, or move
 * it with the arrow keys. The part up to the thumb is filled with the accent. The step is 1.
 * While it moves it fires `mk-input` with { value } on every change; when the user lets go
 * (or after a key) it fires `mk-change` with { value }. Showing what the value points at (a
 * page, a time) is the consumer's job. label is the input's accessible name.
 * <mk-seek value="3" min="1" max="7" label="Slide"></mk-seek>
 */
export class MkSeek extends LitElement {
  static events = ["mk-input", "mk-change"] as const;
  declare static readonly eventTypes: MkSeekEvents;

  static properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    label: {},
  };

  static styles = [
    base,
    css`
      input {
        --track: 4px;
        --thumb: 14px;
        display: block;
        width: 100%;
        height: 36px;
        margin: 0;
        background: transparent;
        cursor: pointer;
        appearance: none;
      }
      input::-webkit-slider-runnable-track {
        height: var(--track);
        border-radius: var(--radius-full);
        background: linear-gradient(
          to right,
          var(--accent) var(--p),
          var(--chip) var(--p)
        );
        transition: height 0.15s;
      }
      input::-webkit-slider-thumb {
        width: var(--thumb);
        height: var(--thumb);
        margin-top: calc((var(--track) - var(--thumb)) / 2);
        border: none;
        border-radius: var(--radius-full);
        background: var(--accent);
        appearance: none;
        transition: transform 0.15s;
      }
      input::-moz-range-track {
        height: var(--track);
        border-radius: var(--radius-full);
        background: var(--chip);
        transition: height 0.15s;
      }
      input::-moz-range-progress {
        height: var(--track);
        border-radius: var(--radius-full);
        background: var(--accent);
        transition: height 0.15s;
      }
      input::-moz-range-thumb {
        width: var(--thumb);
        height: var(--thumb);
        border: none;
        border-radius: var(--radius-full);
        background: var(--accent);
        transition: transform 0.15s;
      }
      input:hover,
      input:focus-visible {
        --track: 6px;
      }
      input:hover::-webkit-slider-thumb,
      input:focus-visible::-webkit-slider-thumb {
        transform: scale(1.2);
      }
      input:hover::-moz-range-thumb,
      input:focus-visible::-moz-range-thumb {
        transform: scale(1.2);
      }
      input:focus-visible {
        outline-offset: 0;
        border-radius: var(--radius-sm);
      }
      @media (prefers-reduced-motion: reduce) {
        input::-webkit-slider-runnable-track,
        input::-webkit-slider-thumb,
        input::-moz-range-track,
        input::-moz-range-progress,
        input::-moz-range-thumb {
          transition: none;
        }
      }
    `,
  ];

  declare value: number;
  declare min: number;
  declare max: number;
  declare label: string;

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.label = "Position";
  }

  private onInput(e: Event): void {
    if (isTag(e.target, "input")) {
      this.value = Number(e.target.value);
      emit(this, MkSeek, "mk-input", { value: this.value });
    }
  }

  private onChange(e: Event): void {
    if (isTag(e.target, "input")) {
      this.value = Number(e.target.value);
      emit(this, MkSeek, "mk-change", { value: this.value });
    }
  }

  render() {
    const min = Number.isFinite(this.min) ? this.min : 0;
    const max = Math.max(min, Number.isFinite(this.max) ? this.max : 100);
    const v = Math.min(
      max,
      Math.max(min, Number.isFinite(this.value) ? this.value : min),
    );
    const p = max > min ? ((v - min) / (max - min)) * 100 : 100;
    return html`<input
      part="input"
      type="range"
      step="1"
      min=${min}
      max=${max}
      .value=${String(v)}
      aria-label=${this.label}
      style="--p:${p}%"
      @input=${this.onInput}
      @change=${this.onChange}
    />`;
  }
}

defineElement("mk-seek", MkSeek);

declare global {
  interface HTMLElementTagNameMap {
    "mk-seek": MkSeek;
  }
}

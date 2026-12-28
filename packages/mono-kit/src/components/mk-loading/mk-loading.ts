import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * A loading indicator. kind: spinner (default), dots or skeleton. size sets the spinner size
 * in px; label is read out by screen readers. Motion stops under prefers-reduced-motion.
 */
export class MkLoading extends LitElement {
  static properties = { kind: {}, size: { type: Number }, label: {} };
  static styles = [
    base,
    css`
      .spin {
        width: var(--s);
        height: var(--s);
        border-radius: var(--radius-full);
        border: 3px solid var(--chip);
        border-top-color: var(--accent);
        animation: sp 0.8s linear infinite;
      }
      .dots {
        display: inline-flex;
        gap: var(--space-2);
      }
      .dots i {
        width: 8px;
        height: 8px;
        border-radius: var(--radius-full);
        background: var(--accent);
        animation: dt 1s ease-in-out infinite;
      }
      .dots i:nth-child(2) {
        animation-delay: 0.15s;
      }
      .dots i:nth-child(3) {
        animation-delay: 0.3s;
      }
      .skel {
        width: min(100%, 360px);
        display: grid;
        gap: var(--space-3);
      }
      .skel i {
        display: block;
        height: 12px;
        border-radius: var(--radius-sm);
        background: linear-gradient(90deg, var(--chip), var(--line), var(--chip));
        background-size: 200% 100%;
        animation: sk 1.2s linear infinite;
      }
      @keyframes sp {
        to {
          transform: rotate(360deg);
        }
      }
      @keyframes dt {
        50% {
          opacity: 0.3;
          transform: translateY(-3px);
        }
      }
      @keyframes sk {
        to {
          background-position: -200% 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .spin,
        .dots i,
        .skel i {
          animation: none;
        }
      }
    `,
  ];

  declare kind: "spinner" | "dots" | "skeleton";
  declare size: number;
  declare label: string;

  constructor() {
    super();
    this.kind = "spinner";
    this.size = 32;
    this.label = "Loading";
  }

  render() {
    if (this.kind === "dots") {
      return html`<span part="loading" class="dots" role="status" aria-label=${this.label}
        ><i></i><i></i><i></i
      ></span>`;
    }
    if (this.kind === "skeleton") {
      return html`<div part="loading" class="skel" aria-hidden="true"
        ><i style="width:60%"></i><i></i><i style="width:80%"></i
      ></div>`;
    }
    return html`<div part="loading" class="spin" style="--s:${this.size}px" role="status" aria-label=${this.label}></div>`;
  }
}

defineElement("mk-loading", MkLoading);

declare global {
  interface HTMLElementTagNameMap {
    "mk-loading": MkLoading;
  }
}

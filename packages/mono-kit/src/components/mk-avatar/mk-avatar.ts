import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * A round image, such as a profile picture. The <img> goes inside, written by the consumer,
 * with its own alt text; it is cropped to a circle. size: sm (32px), md (48px), lg (96px).
 * <mk-avatar size="lg"><img src="https://example.com/avatar.png" alt="Name"></mk-avatar>
 */
export class MkAvatar extends LitElement {
  static properties = { size: { reflect: true } };

  static styles = [
    base,
    css`
      .avatar {
        display: inline-grid;
        place-items: center;
        flex: 0 0 var(--av);
        width: var(--av);
        height: var(--av);
        border: 1px solid var(--line);
        border-radius: var(--radius-full);
        background: var(--chip);
        overflow: hidden;
        vertical-align: middle;
      }
      ::slotted(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      :host([size='sm']) {
        --av: 32px;
      }
      :host([size='md']) {
        --av: 48px;
      }
      :host([size='lg']) {
        --av: 96px;
      }
    `,
  ];

  declare size: "sm" | "md" | "lg";

  constructor() {
    super();
    this.size = "md";
  }

  render() {
    return html`<span part="avatar" class="avatar"><slot></slot></span>`;
  }
}

defineElement("mk-avatar", MkAvatar);

declare global {
  interface HTMLElementTagNameMap {
    "mk-avatar": MkAvatar;
  }
}

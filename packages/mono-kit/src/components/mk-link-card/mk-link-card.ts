import { LitElement, css, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { base } from '../_shared/base';
import { adoptLightSheet } from '../_shared/light-sheet';

// Rules for the light DOM around the card (see adoptLightSheet).
// - Cards that follow each other get a gap. :where() keeps it weaker than the spacing of a
//   container such as mk-prose, which then sets the gap itself.
// - The slotted image fills the image box. This lives here and not in ::slotted() because the
//   page's own img rules (mk-prose rounds and resizes every img, resets often set height: auto)
//   beat ::slotted(); this selector is more specific than those, so the image keeps square
//   inner edges and the card's overflow alone rounds its outer corners.
// - How the image fits comes from --lc-fit, which the shadow styles set on the image box: both
//   the large box (16:9) and the small thumbnail beside the text stretch the image to the box
//   (fill, as ogp-card does), so nothing is cut. --lc-inset is the space between the
//   image and its box (10px for the small thumbnail). The slotted img inherits both variables
//   from its slot's box.
const lightStyles = css`
  :where(mk-link-card + mk-link-card) {
    margin-top: var(--space-4);
  }
  mk-link-card > img[slot='image'] {
    position: absolute;
    inset: var(--lc-inset, 0px);
    width: calc(100% - 2 * var(--lc-inset, 0px));
    max-width: none;
    height: calc(100% - 2 * var(--lc-inset, 0px));
    margin: 0;
    border-radius: 0;
    object-fit: var(--lc-fit, cover);
  }
`;

// The large / small rule of layout="auto": large when the page asks for the large card
// (twitter:card = summary_large_image), else when the image is at least 300px wide and
// landscape (width at least 1.2 times the height). Anything else is small. A card with no
// image stays small even with summary_large_image, as there is nothing to show large.
const LARGE_CARD = 'summary_large_image';
const isLarge = (cardType: string | undefined, w: number, h: number): boolean =>
  cardType === LARGE_CARD || (w >= 300 && h > 0 && w / h >= 1.2);

/**
 * A link card (OGP style). layout="vert" puts the image above the text. layout="auto" picks
 * vert (large) or row (small) from card-type and the size of the slotted image: the img's
 * width / height attributes when both are set, else its natural size once it has loaded.
 * <mk-link-card href="https://example.com/"><img slot="image" alt="">Title
 *   <span slot="description">Description</span><span slot="url">example.com</span></mk-link-card>
 */
export class MkLinkCard extends LitElement {
  static properties = {
    layout: { reflect: true },
    href: {},
    cardType: { attribute: 'card-type' },
    _large: { state: true },
    _pic: { state: true },
    _image: { state: true },
  };
  static styles = [
    base,
    css`
      /* The host takes a box (unlike base's display: contents), so the margins that a
         container gives its children, and the gap between cards, apply to the card. */
      :host {
        display: block;
        width: min(100%, 480px);
      }
      a {
        display: flex;
        width: 100%;
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        overflow: hidden;
        background: var(--surface);
        color: inherit;
        text-decoration: none;
        transition: border-color 0.15s;
      }
      a:hover {
        border-color: var(--accent);
      }
      .tx {
        flex: 1;
        padding: var(--space-4) var(--space-4);
        display: grid;
        gap: var(--space-2);
      }
      .t {
        font-weight: 700;
        line-height: 1.4;
      }
      .d {
        font-size: var(--text-sm);
        color: var(--fg-2);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .u {
        font: 500 var(--text-xs) var(--mono);
        color: var(--accent);
      }
      .img {
        flex: 0 0 120px;
        background: linear-gradient(135deg, var(--accent-soft), var(--chip));
        display: grid;
        place-items: center;
        color: var(--accent);
        font: 700 var(--text-lg) var(--mono);
      }
      :host([layout='vert']) a,
      a.large {
        flex-direction: column;
      }
      :host([layout='vert']) .img,
      a.large .img {
        flex-basis: 140px;
      }
      /* A real image is stretched to its box (fill): 16:9 across the card when large, a 96px
         square with 10px inside beside the text when small (as in ogp-card). The box has no
         background of its own, so the 10px around the small image is the card's own color. */
      .img.pic {
        position: relative;
        overflow: hidden;
        background: none;
        --lc-fit: fill;
        flex: 0 0 96px;
        height: 96px;
        --lc-inset: 10px;
      }
      :host([layout='vert']) .img.pic,
      a.large .img.pic {
        flex: none;
        height: auto;
        aspect-ratio: 16 / 9;
        --lc-inset: 0px;
      }
      @media (prefers-reduced-motion: reduce) {
        a {
          transition: none;
        }
      }
      @media (max-width: 600px) {
        a {
          flex-direction: column;
        }
        .img {
          flex-basis: 100px;
        }
        /* A small image cropped to a wide band says nothing, so the small card of
           layout="auto" keeps its thumbnail beside the text on narrow screens too. */
        a.small {
          flex-direction: row;
        }
        a.small .img {
          flex-basis: 96px;
        }
        /* layout="row" stacks on narrow screens, so its image keeps the band across the card. */
        :host(:not([layout='vert'])) a:not(.small):not(.large) .img.pic {
          flex: 0 0 100px;
          height: auto;
          --lc-inset: 0px;
        }
      }
    `,
  ];

  declare href?: string;
  declare layout: 'row' | 'vert' | 'auto';
  declare cardType?: string;
  declare _large: boolean;
  declare _pic: boolean;
  declare _image: boolean;

  private _img?: HTMLImageElement;

  constructor() {
    super();
    this.layout = 'row';
    this._large = false;
    this._pic = false;
    this._image = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    adoptLightSheet(this, lightStyles);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.watch(undefined);
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has('cardType')) this.measure();
  }

  // The image slot may hold the img itself or a wrapper around it (picture, a span).
  private onImage = (e: Event): void => {
    const el = (e.target as HTMLSlotElement).assignedElements()[0];
    // With nothing in the image slot the image box is left out, so no empty band shows.
    this._image = !!el;
    const img = el && (el instanceof HTMLImageElement ? el : el.querySelector('img'));
    this._pic = !!img;
    this.watch(img ?? undefined);
  };

  private watch(img: HTMLImageElement | undefined): void {
    this._img?.removeEventListener('load', this.measure);
    this._img = img;
    // load fires again when the src changes, so the card follows a replaced image.
    img?.addEventListener('load', this.measure);
    this.measure();
  }

  private measure = (): void => {
    const img = this._img;
    if (!img) {
      this._large = false;
      return;
    }
    const w = Number(img.getAttribute('width'));
    const h = Number(img.getAttribute('height'));
    this._large =
      w > 0 && h > 0 ? isLarge(this.cardType, w, h) : isLarge(this.cardType, img.naturalWidth, img.naturalHeight);
  };

  render() {
    const size = this.layout === 'auto' ? (this._large ? 'large' : this._pic ? 'small' : '') : '';
    return html`<a
      part="card"
      class=${size}
      href=${ifDefined(this.href)}
      ><span part="image" class=${this._pic ? 'img pic' : 'img'} ?hidden=${!this._image}><slot name="image" @slotchange=${this.onImage}></slot></span
      ><span class="tx"
        ><span part="title" class="t"><slot></slot></span
        ><span part="description" class="d"><slot name="description"></slot></span
        ><span part="url" class="u"><slot name="url"></slot></span></span
    ></a>`;
  }
}

customElements.define('mk-link-card', MkLinkCard);

import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { isTag, slotElements } from "../_shared/guards";
import { adoptLightSheet } from "../_shared/light-sheet";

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
const LARGE_CARD = "summary_large_image";
const isLarge = (cardType: string | undefined, w: number, h: number): boolean =>
  cardType === LARGE_CARD || (w >= 300 && h > 0 && w / h >= 1.2);

// ogp-origin: the card reads its values from the OGP API of a server that answers /api/ogp with
// createOgpHandler of mono-kit/ogp (the mono-kit Worker in apps/backend does),
// GET <origin>/api/ogp?url=<href>, which answers { title, description, image, url, cardType }.
// The attribute holds only the server's origin; the card adds the path. One request per
// endpoint and URL for the whole page, so the same link shown twice is read once (the API's
// Cache-Control also lets the browser keep the answer). A failed read is not kept, so a
// later card can try again.
type Ogp = {
  title: string;
  description: string;
  image: string;
  cardType: string;
};
const OGP_PATH = "/api/ogp";
const ogpCache = new Map<string, Promise<Ogp | null>>();

const textOf = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
// Only an absolute http(s) URL goes into src (keeps javascript: and the like out).
const webUrl = (v: unknown): string => {
  try {
    const u = new URL(textOf(v));
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
};

const readOgp = (endpoint: string): Promise<Ogp | null> => {
  let result = ogpCache.get(endpoint);
  if (!result) {
    result = fetch(endpoint, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        const body: unknown = res.ok
          ? await res.json().catch(() => null)
          : null;
        if (typeof body !== "object" || body === null || !("title" in body)) {
          return null;
        }
        const title = textOf(body.title);
        if (!title) {
          return null;
        }
        return {
          title,
          description: "description" in body ? textOf(body.description) : "",
          image: "image" in body ? webUrl(body.image) : "",
          cardType: "cardType" in body ? textOf(body.cardType) : "",
        };
      })
      .catch(() => null)
      .then((ogp) => {
        if (!ogp) {
          ogpCache.delete(endpoint);
        }
        return ogp;
      });
    ogpCache.set(endpoint, result);
  }
  return result;
};

const hostOf = (href: string): string => {
  try {
    return new URL(href, document.baseURI).hostname;
  } catch {
    return "";
  }
};

/**
 * A link card (OGP style). layout="vert" puts the image above the text. layout="auto" picks
 * vert (large) or row (small) from card-type and the size of the slotted image: the img's
 * width / height attributes when both are set, else its natural size once it has loaded.
 * <mk-link-card href="https://example.com/"><img slot="image" alt="">Title
 *   <span slot="description">Description</span><span slot="url">example.com</span></mk-link-card>
 * With ogp-origin (the origin of a server that answers /api/ogp with createOgpHandler of
 * mono-kit/ogp, e.g. https://example.com) the card reads
 * the OGP of href from that server's /api/ogp and puts the image, title, description and
 * domain in itself. While it reads, the title and description show as skeleton bars; when it
 * cannot read them, what was written inside stays (with nothing inside, the URL and domain).
 * <mk-link-card href="https://example.com/a" layout="auto" ogp-origin="https://example.com">https://example.com/a</mk-link-card>
 */
export class MkLinkCard extends LitElement {
  static properties = {
    layout: { reflect: true },
    href: {},
    cardType: { attribute: "card-type" },
    ogpOrigin: { attribute: "ogp-origin" },
    _large: { state: true },
    _loading: { state: true },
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
      /* Skeleton bars for the title and description while ogp-origin is being read. */
      .sk {
        display: block;
        height: 1em;
        border-radius: var(--radius-sm);
        background: linear-gradient(90deg, var(--chip), var(--line), var(--chip));
        background-size: 200% 100%;
        animation: lc-sk 1.2s linear infinite;
      }
      .sk.short {
        width: 60%;
      }
      @keyframes lc-sk {
        to {
          background-position: -200% 0;
        }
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
        .sk {
          animation: none;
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
  declare layout: "row" | "vert" | "auto";
  declare cardType?: string;
  declare ogpOrigin?: string;
  declare _large: boolean;
  declare _loading: boolean;
  declare _pic: boolean;
  declare _image: boolean;

  private _img?: HTMLImageElement;
  // The endpoint the card last asked; an answer for another one (href or ogp-origin changed
  // meanwhile) is dropped.
  private _endpoint = "";

  constructor() {
    super();
    this.layout = "row";
    this._large = false;
    this._pic = false;
    this._image = false;
    this._loading = false;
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
    if (changed.has("cardType")) {
      this.measure();
    }
    if (changed.has("href") || changed.has("ogpOrigin")) {
      void this.loadOgp();
    }
  }

  private endpoint(): string {
    if (!this.ogpOrigin || !this.href) {
      return "";
    }
    try {
      const api = new URL(OGP_PATH, new URL(this.ogpOrigin, document.baseURI));
      api.searchParams.set("url", new URL(this.href, document.baseURI).href);
      return api.href;
    } catch {
      return "";
    }
  }

  private async loadOgp(): Promise<void> {
    const endpoint = this.endpoint();
    this._endpoint = endpoint;
    if (!endpoint) {
      this._loading = false;
      return;
    }
    this._loading = true;
    const ogp = await readOgp(endpoint);
    if (this._endpoint !== endpoint) {
      return;
    }
    this._loading = false;
    if (ogp) {
      this.fill(ogp);
    } else if (!this.textContent?.trim() && !this.children.length) {
      this.fill(null);
    }
  }

  // Replaces the light DOM with the read values (text goes in as text, never as HTML). With no
  // values, the URL is the title, so the card still says where it leads.
  private fill(ogp: Ogp | null): void {
    const href = this.href ?? "";
    const parts: Array<Node | string> = [];
    if (ogp?.image) {
      const img = document.createElement("img");
      img.slot = "image";
      img.src = ogp.image;
      img.alt = "";
      img.loading = "lazy";
      parts.push(img);
    }
    parts.push(ogp?.title ?? href);
    if (ogp?.description) {
      const d = document.createElement("span");
      d.slot = "description";
      d.textContent = ogp.description;
      parts.push(d);
    }
    const host = hostOf(href);
    if (host) {
      const u = document.createElement("span");
      u.slot = "url";
      u.textContent = host;
      parts.push(u);
    }
    // As an attribute, so the filled card reads like one written by hand (the property follows).
    if (ogp?.cardType) {
      this.setAttribute("card-type", ogp.cardType);
    }
    this.replaceChildren(...parts);
  }

  // The image slot may hold the img itself or a wrapper around it (picture, a span).
  private onImage = (e: Event): void => {
    const el = slotElements(e)[0];
    // With nothing in the image slot the image box is left out, so no empty band shows.
    this._image = !!el;
    const img = el && (isTag(el, "img") ? el : el.querySelector("img"));
    this._pic = !!img;
    this.watch(img ?? undefined);
  };

  private watch(img: HTMLImageElement | undefined): void {
    this._img?.removeEventListener("load", this.measure);
    this._img = img;
    // load fires again when the src changes, so the card follows a replaced image.
    img?.addEventListener("load", this.measure);
    this.measure();
  }

  private measure = (): void => {
    const img = this._img;
    if (!img) {
      this._large = false;
      return;
    }
    const w = Number(img.getAttribute("width"));
    const h = Number(img.getAttribute("height"));
    this._large =
      w > 0 && h > 0
        ? isLarge(this.cardType, w, h)
        : isLarge(this.cardType, img.naturalWidth, img.naturalHeight);
  };

  render() {
    const size =
      this.layout === "auto"
        ? this._large
          ? "large"
          : this._pic
            ? "small"
            : ""
        : "";
    return html`<a
      part="card"
      class=${size}
      href=${ifDefined(this.href)}
      aria-busy=${ifDefined(this._loading ? "true" : undefined)}
      ><span part="image" class=${this._pic ? "img pic" : "img"} ?hidden=${!this._image}><slot name="image" @slotchange=${this.onImage}></slot></span
      ><span class="tx"
        ><span part="title" class="t" ?hidden=${this._loading}><slot></slot></span
        ><span part="description" class="d" ?hidden=${this._loading}><slot name="description"></slot></span
        >${this._loading ? html`<span class="sk"></span><span class="sk short"></span>` : ""}<span part="url" class="u"
          ><slot name="url"></slot></span></span
    ></a>`;
  }
}

defineElement("mk-link-card", MkLinkCard);

declare global {
  interface HTMLElementTagNameMap {
    "mk-link-card": MkLinkCard;
  }
}

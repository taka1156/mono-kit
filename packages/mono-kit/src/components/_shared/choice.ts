import { LitElement, css, html } from "lit";
import type { TemplateResult } from "lit";
import { base } from "./base";
import { isTag } from "./guards";

// The native `checked` property of <input>. Setting it from script fires no event, so each
// slotted input gets an own `checked` property that calls the native one and then tells every
// mk-checkbox / mk-radio / mk-switch to read again (checking one radio unchecks the others in
// its group without any call on them). Removing the own property restores the native one.
// `indeterminate` (a checkbox's mixed state) has no attribute and fires no event either, so it
// is watched the same way.
const watched = ["checked", "indeterminate"] as const;
const native: Record<(typeof watched)[number], PropertyDescriptor> = {
  checked:
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked") ??
    {},
  indeterminate:
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "indeterminate",
    ) ?? {},
};
const live = new Set<MkChoice>();

function watchChecked(input: HTMLInputElement): void {
  for (const k of watched) {
    Object.defineProperty(input, k, {
      configurable: true,
      enumerable: native[k].enumerable,
      get(): boolean {
        return Boolean(native[k].get?.call(this));
      },
      set(value: boolean) {
        native[k].set?.call(this, value);
        for (const el of live) {
          el._sync();
        }
      },
    });
  }
}

function unwatchChecked(input: HTMLInputElement): void {
  for (const k of watched) {
    if (Object.hasOwn(input, k)) {
      delete (input as { checked?: boolean; indeterminate?: boolean })[k];
    }
  }
}

// Shared by mk-checkbox, mk-radio and mk-switch. The native <input> stays in the light DOM
// (so it takes part in forms) and is visually hidden; the shadow root draws the box.
// CSS inside the shadow root cannot read the slotted input's :checked, so its checked,
// disabled and focus state is copied into this element and drawn from there.
export abstract class MkChoice extends LitElement {
  static properties = {
    _checked: { state: true },
    _mixed: { state: true },
    _disabled: { state: true },
    _focus: { state: true },
  };

  static styles = [
    base,
    css`
      .row {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: var(--space-3);
        min-height: 36px;
        cursor: pointer;
        color: var(--fg);
      }
      .row.off {
        opacity: 0.45;
        cursor: not-allowed;
      }
      ::slotted(input) {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: 0;
        opacity: 0;
      }
      ::slotted(label) {
        cursor: inherit;
      }
      .focus {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }
    `,
  ];

  declare _checked: boolean;
  declare _mixed: boolean;
  declare _disabled: boolean;
  declare _focus: boolean;
  private input: HTMLInputElement | null = null;
  private root: Node | null = null;
  private observer = new MutationObserver(() => this.read());
  private onChange = () => this.read();
  // A form reset fires before the inputs are reset, so read them on the next task.
  private onReset = () => setTimeout(() => this.read());

  constructor() {
    super();
    this._checked = false;
    this._mixed = false;
    this._disabled = false;
    this._focus = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    // A radio that gets unchecked fires no event itself, so listen where every change bubbles.
    this.root = this.getRootNode();
    this.root.addEventListener("change", this.onChange);
    this.root.addEventListener("reset", this.onReset, true);
    live.add(this);
    this.attach();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.root?.removeEventListener("change", this.onChange);
    this.root?.removeEventListener("reset", this.onReset, true);
    live.delete(this);
    this.observer.disconnect();
    if (this.input) {
      unwatchChecked(this.input);
    }
    this.input = null;
  }

  private attach(): void {
    const input = this.querySelector<HTMLInputElement>(":scope > input");
    if (input !== this.input) {
      this.observer.disconnect();
      if (this.input) {
        unwatchChecked(this.input);
      }
      this.input = input;
      if (input) {
        watchChecked(input);
        this.observer.observe(input, {
          attributes: true,
          attributeFilter: ["checked", "disabled"],
        });
      }
    }
    this.read();
  }

  // Internal: reads the input's state again. Called when any watched input's `checked` is set.
  _sync(): void {
    this.read();
  }

  private read(): void {
    this._checked = !!this.input?.checked;
    this._mixed = !!this.input?.indeterminate;
    this._disabled = !!this.input?.disabled;
  }

  // A click on the drawn box (outside the light-DOM label) toggles the input too.
  private onClick(e: MouseEvent): void {
    const input = this.input;
    if (!input) {
      return;
    }
    const path = e.composedPath();
    if (path.includes(input)) {
      return;
    }
    if (path.some((n) => isTag(n, "label") && n.control === input)) {
      return;
    }
    input.click();
  }

  private onFocus(e: FocusEvent): void {
    this._focus =
      e.type === "focusin" && !!this.input?.matches(":focus-visible");
  }

  protected abstract box(): TemplateResult;

  // The box's classes: its own name plus the copied state (mixed is the checkbox's indeterminate).
  protected state(name: string): string {
    return [
      name,
      this._checked ? "on" : "",
      this._mixed ? "mixed" : "",
      this._focus ? "focus" : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  render() {
    return html`<span
      part="control"
      class=${this._disabled ? "row off" : "row"}
      @click=${this.onClick}
      @focusin=${this.onFocus}
      @focusout=${this.onFocus}
      >${this.box()}<slot @slotchange=${() => this.attach()}></slot
    ></span>`;
  }
}

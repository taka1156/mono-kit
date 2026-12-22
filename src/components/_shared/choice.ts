import { LitElement, css, html, type TemplateResult } from 'lit';
import { base } from './base';

// Shared by mk-checkbox, mk-radio and mk-switch. The native <input> stays in the light DOM
// (so it takes part in forms) and is visually hidden; the shadow root draws the box.
// CSS inside the shadow root cannot read the slotted input's :checked, so its checked,
// disabled and focus state is copied into this element and drawn from there.
export abstract class MkChoice extends LitElement {
  static properties = {
    _checked: { state: true },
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
    this._disabled = false;
    this._focus = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    // A radio that gets unchecked fires no event itself, so listen where every change bubbles.
    this.root = this.getRootNode();
    this.root.addEventListener('change', this.onChange);
    this.root.addEventListener('reset', this.onReset, true);
    this.attach();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.root?.removeEventListener('change', this.onChange);
    this.root?.removeEventListener('reset', this.onReset, true);
    this.observer.disconnect();
  }

  private attach(): void {
    const input = this.querySelector<HTMLInputElement>(':scope > input');
    if (input !== this.input) {
      this.observer.disconnect();
      this.input = input;
      if (input) this.observer.observe(input, { attributes: true, attributeFilter: ['checked', 'disabled'] });
    }
    this.read();
  }

  private read(): void {
    this._checked = !!this.input?.checked;
    this._disabled = !!this.input?.disabled;
  }

  // A click on the drawn box (outside the light-DOM label) toggles the input too.
  private onClick(e: MouseEvent): void {
    const input = this.input;
    if (!input) return;
    const path = e.composedPath();
    if (path.includes(input)) return;
    if (path.some((n) => n instanceof HTMLLabelElement && n.control === input)) return;
    input.click();
  }

  private onFocus(e: FocusEvent): void {
    this._focus = e.type === 'focusin' && !!this.input?.matches(':focus-visible');
  }

  protected abstract box(): TemplateResult;

  // The box's classes: its own name plus the copied state.
  protected state(name: string): string {
    return [name, this._checked ? 'on' : '', this._focus ? 'focus' : ''].filter(Boolean).join(' ');
  }

  render() {
    return html`<span
      part="control"
      class=${this._disabled ? 'row off' : 'row'}
      @click=${this.onClick}
      @focusin=${this.onFocus}
      @focusout=${this.onFocus}
      >${this.box()}<slot @slotchange=${() => this.attach()}></slot
    ></span>`;
  }
}

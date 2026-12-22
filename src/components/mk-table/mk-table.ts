import { LitElement, css, html } from 'lit';
import { base } from '../_shared/base';

// Styles for the consumer's own <table>. Styles in a shadow root cannot reach the rows and
// cells of a slotted table, so this sheet is added once to the document (or the shadow
// root) that holds the mk-table. Every selector starts at mk-table, so it touches nothing else.
const tableStyles = css`
  mk-table > table {
    width: min(100%, 560px);
    border-collapse: collapse;
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    overflow: hidden;
    font-size: var(--text-sm);
  }
  mk-table > table th {
    text-align: left;
    font: 700 var(--text-xs) var(--mono);
    color: var(--fg-2);
    background: var(--chip);
    padding: var(--space-3) var(--space-4);
  }
  mk-table > table td {
    padding: var(--space-3) var(--space-4);
    border-top: 1px solid var(--line);
  }
  mk-table[variant='striped'] > table tr:nth-child(even) td {
    background: color-mix(in srgb, var(--chip) 50%, transparent);
  }
  mk-table > table tr:hover td {
    background: var(--accent-soft);
  }
`;

let sheet: CSSStyleSheet | null = null;

/**
 * Styles a native table written in the light DOM. variant="striped" shades every other row.
 * <mk-table variant="striped"><table><thead>…</thead><tbody>…</tbody></table></mk-table>
 * The table keeps its native semantics; the page's own table CSS can still apply to it.
 */
export class MkTable extends LitElement {
  static styles = base;

  connectedCallback(): void {
    super.connectedCallback();
    const root = this.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) return;
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(tableStyles.cssText);
    }
    if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }

  render() {
    return html`<slot></slot>`;
  }
}

customElements.define('mk-table', MkTable);

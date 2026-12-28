import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { adoptLightSheet } from "../_shared/light-sheet";

// Styles for the consumer's own <table>. Styles in a shadow root cannot reach the rows and
// cells of a slotted table, so this sheet is added to the document (see adoptLightSheet).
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
  /* Sorted column: the arrow follows aria-sort. It has empty alt text, because screen
     readers already announce the sort order from aria-sort. */
  mk-table > table th[aria-sort='ascending']::after,
  mk-table > table th[aria-sort='descending']::after {
    margin-inline-start: var(--space-1);
    color: var(--accent);
  }
  mk-table > table th[aria-sort='ascending']::after {
    content: '↑' / '';
  }
  mk-table > table th[aria-sort='descending']::after {
    content: '↓' / '';
  }
  /* Numbers: right-aligned, with digits of equal width so columns line up. */
  mk-table > table :is(th, td)[data-num] {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  /* Row actions: the buttons in the cell line up at its right end. */
  mk-table > table :is(th, td)[data-actions] {
    text-align: right;
    white-space: nowrap;
  }
  mk-table > table td[data-actions] > * + *,
  mk-table > table td[data-actions] > mk-button + mk-button::part(button) {
    margin-inline-start: var(--space-2);
  }
  mk-table[variant='striped'] > table tr:nth-child(even) td {
    background: color-mix(in srgb, var(--chip) 50%, transparent);
  }
  mk-table > table tr:hover td {
    background: var(--accent-soft);
  }
`;

/**
 * Styles a native table written in the light DOM. variant="striped" shades every other row.
 * <mk-table variant="striped"><table><thead>…</thead><tbody>…</tbody></table></mk-table>
 * The table keeps its native semantics; the page's own table CSS can still apply to it.
 * States set on the cells: aria-sort="ascending" | "descending" on a th draws the sort arrow,
 * data-num on a th or td right-aligns a number, data-actions on the last cell lines up its
 * buttons at the right end.
 */
export class MkTable extends LitElement {
  static properties = { variant: { reflect: true } };

  static styles = base;

  declare variant: "plain" | "striped";

  constructor() {
    super();
    this.variant = "plain";
  }

  connectedCallback(): void {
    super.connectedCallback();
    adoptLightSheet(this, tableStyles);
  }

  render() {
    return html`<slot></slot>`;
  }
}

defineElement("mk-table", MkTable);

declare global {
  interface HTMLElementTagNameMap {
    "mk-table": MkTable;
  }
}

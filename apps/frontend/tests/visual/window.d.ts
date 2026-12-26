// What the tests record on window inside the page (page.evaluate), typed once here.
declare global {
  interface Window {
    /** detail.reason of each mk-close (dialog.spec.ts, splash.spec.ts). */
    closes: Array<string>;
    /** detail.value of each mk-select (dropdown.spec.ts). */
    picks: Array<string>;
    /** detail.value / detail.href (list, toc) or detail.index (tabs) of each mk-change. */
    changes: Array<string | number>;
  }
}

export {};

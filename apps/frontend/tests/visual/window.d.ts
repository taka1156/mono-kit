// What the tests record on window inside the page (page.evaluate), typed once here.
declare global {
  interface Window {
    /** detail.reason of each mk-close (dialog.spec.ts, splash.spec.ts). */
    closes: Array<string>;
    /** detail.value of each mk-select (dropdown.spec.ts). */
    picks: Array<string>;
    /** detail.value / detail.href (list, toc, accent picker) or detail.index (tabs) of each mk-change; "mk-input:4"-style entries (seek). */
    changes: Array<string | number>;
  }
}

export {};

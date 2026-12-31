// The parent each child tag must sit in (mk-tab works only inside mk-tabs). Written by hand: the
// component code does not say it.
export const parents: Record<string, string> = {
  "mk-tab": "mk-tabs",
  "mk-radio": "mk-radio-group",
  "mk-menu-item": "mk-dropdown",
  "mk-toast": "mk-toast-region",
  "mk-accent": "mk-accent-picker",
  "mk-feed-item": "mk-feed",
  "mk-list-item": "mk-list",
};

// Snapshot cases for the catalog. Each case is one component with control values
// (catalog URL params). Every case is captured in light and dark with the cyan accent.
// Controls left out use the component's default values. shot: 'page' captures the whole
// viewport instead of the preview area, for overlays that sit in the top layer.

export type Case = {
  name: string;
  component: string;
  params?: Record<string, string>;
  shot?: "page";
};

export const cases: Array<Case> = [
  {
    name: "button-primary",
    component: "button",
    params: { variant: "primary" },
  },
  {
    name: "button-secondary",
    component: "button",
    params: { variant: "secondary" },
  },
  { name: "button-ghost", component: "button", params: { variant: "ghost" } },
  { name: "button-danger", component: "button", params: { variant: "danger" } },
  { name: "button-sm", component: "button", params: { size: "sm" } },
  { name: "button-lg", component: "button", params: { size: "lg" } },
  { name: "button-disabled", component: "button", params: { disabled: "on" } },
  { name: "button-icon", component: "button", params: { icon: "on" } },
  { name: "button-icon-only", component: "button", params: { icon: "only" } },
  {
    name: "button-icon-only-secondary",
    component: "button",
    params: { icon: "only", variant: "secondary" },
  },
  { name: "button-loading", component: "button", params: { loading: "on" } },

  { name: "link", component: "link" },
  { name: "link-icon", component: "link", params: { icon: "on" } },
  { name: "link-icon-only", component: "link", params: { icon: "only" } },

  { name: "heading-plain", component: "heading", params: { style: "plain" } },
  { name: "heading-accent", component: "heading", params: { style: "accent" } },
  { name: "heading-bar", component: "heading", params: { style: "bar" } },
  { name: "heading-under", component: "heading", params: { style: "under" } },
  { name: "heading-h2", component: "heading", params: { level: "h2" } },
  { name: "heading-h3", component: "heading", params: { level: "h3" } },

  { name: "text-default", component: "text", params: { tone: "default" } },
  { name: "text-muted", component: "text", params: { tone: "muted" } },

  { name: "pill-ok", component: "pill", params: { level: "ok" } },
  { name: "pill-warn", component: "pill", params: { level: "warn" } },
  { name: "pill-danger", component: "pill", params: { level: "danger" } },
  { name: "pill-muted", component: "pill", params: { level: "muted" } },
  { name: "pill-accent", component: "pill", params: { level: "accent" } },

  { name: "tag-off", component: "tag", params: { selected: "off" } },
  { name: "tag-on", component: "tag", params: { selected: "on" } },
  {
    name: "tag-link",
    component: "tag",
    params: { selected: "off", link: "on" },
  },
  {
    name: "tag-link-current",
    component: "tag",
    params: { selected: "on", link: "on" },
  },
  {
    name: "tag-icon",
    component: "tag",
    params: { selected: "on", link: "off", icon: "on" },
  },
  {
    name: "tag-icon-link",
    component: "tag",
    params: { selected: "on", link: "on", icon: "on" },
  },

  { name: "callout-point", component: "callout", params: { kind: "point" } },
  { name: "callout-info", component: "callout", params: { kind: "info" } },
  { name: "callout-warn", component: "callout", params: { kind: "warn" } },
  { name: "callout-danger", component: "callout", params: { kind: "danger" } },

  { name: "panel-plain", component: "panel", params: { style: "plain" } },
  { name: "panel-accent", component: "panel", params: { style: "accent" } },

  {
    name: "tabs-line",
    component: "tabs",
    params: { style: "line", count: "3" },
  },
  {
    name: "tabs-pill",
    component: "tabs",
    params: { style: "pill", count: "3" },
  },
  {
    name: "tabs-disabled",
    component: "tabs",
    params: { style: "line", count: "3", disabled: "on" },
  },
  {
    name: "tabs-frame-none",
    component: "tabs",
    params: { style: "line", count: "3", frame: "none" },
  },
  {
    name: "tabs-pill-frame-none",
    component: "tabs",
    params: { style: "pill", count: "3", frame: "none" },
  },

  {
    name: "meter-auto-normal",
    component: "meter",
    params: { value: "42", max: "60", tone: "auto" },
  },
  {
    name: "meter-auto-warn",
    component: "meter",
    params: { value: "50", max: "60", tone: "auto" },
  },
  {
    name: "meter-auto-danger",
    component: "meter",
    params: { value: "58", max: "60", tone: "auto" },
  },
  {
    name: "meter-accent",
    component: "meter",
    params: { value: "58", max: "60", tone: "accent" },
  },

  { name: "seek-start", component: "seek", params: { value: "1" } },
  { name: "seek-middle", component: "seek", params: { value: "4" } },
  { name: "seek-end", component: "seek", params: { value: "7" } },

  { name: "linkcard-row", component: "linkcard", params: { layout: "row" } },
  { name: "linkcard-vert", component: "linkcard", params: { layout: "vert" } },
  {
    name: "linkcard-auto-wide",
    component: "linkcard",
    params: { layout: "auto", image: "wide" },
  },
  {
    name: "linkcard-auto-square",
    component: "linkcard",
    params: { layout: "auto", image: "square" },
  },
  {
    name: "linkcard-no-image",
    component: "linkcard",
    params: { image: "none" },
  },
  { name: "linkcard-two", component: "linkcard", params: { count: "2" } },
  {
    name: "linkcard-prose-vert",
    component: "linkcard",
    params: { layout: "vert", image: "wide", context: "prose" },
  },
  {
    name: "linkcard-prose-row",
    component: "linkcard",
    params: { layout: "row", image: "square", context: "prose" },
  },
  {
    name: "linkcard-auto-large-type",
    component: "linkcard",
    params: { layout: "auto", image: "square", card: "summary_large_image" },
  },

  { name: "feed-tags", component: "feed", params: { count: "3", tags: "on" } },
  {
    name: "feed-no-tags",
    component: "feed",
    params: { count: "3", tags: "off" },
  },
  { name: "feed-empty", component: "feed", params: { count: "0" } },

  { name: "nav-row", component: "nav", params: { direction: "row" } },
  { name: "nav-vertical", component: "nav", params: { direction: "vertical" } },
  {
    name: "nav-frame-none-row",
    component: "nav",
    params: { direction: "row", frame: "none" },
  },
  {
    name: "nav-frame-none-vertical",
    component: "nav",
    params: { direction: "vertical", frame: "none" },
  },
  {
    name: "nav-pill-row",
    component: "nav",
    params: { direction: "row", style: "pill" },
  },
  {
    name: "nav-pill-vertical",
    component: "nav",
    params: { direction: "vertical", style: "pill" },
  },
  {
    name: "menubutton-closed",
    component: "menubutton",
    params: { expanded: "off" },
  },
  {
    name: "menubutton-expanded",
    component: "menubutton",
    params: { expanded: "on" },
  },
  { name: "appbar-wide", component: "appbar", params: { width: "wide" } },
  { name: "appbar-narrow", component: "appbar", params: { width: "narrow" } },
  {
    name: "toc-levels-2",
    component: "toc",
    params: { levels: "2", current: "はじめに" },
  },
  {
    name: "toc-levels-2-3",
    component: "toc",
    params: { levels: "2-3", current: "手順" },
  },
  { name: "list-first", component: "list", params: { selected: "概要" } },
  {
    name: "list-disabled",
    component: "list",
    params: { selected: "メンバー", disabled: "on" },
  },

  {
    name: "loading-spinner",
    component: "loading",
    params: { kind: "spinner" },
  },
  { name: "loading-dots", component: "loading", params: { kind: "dots" } },
  {
    name: "loading-skeleton",
    component: "loading",
    params: { kind: "skeleton" },
  },

  { name: "toggle", component: "toggle" },
  { name: "accent", component: "accent" },
  { name: "accent-sm", component: "accent", params: { size: "sm" } },

  { name: "code-header", component: "code", params: { header: "on" } },
  { name: "code-no-header", component: "code", params: { header: "off" } },
  {
    name: "code-shiki",
    component: "code",
    params: { header: "on", highlight: "shiki" },
  },

  { name: "table-plain", component: "table", params: { style: "plain" } },
  { name: "table-striped", component: "table", params: { style: "striped" } },
  {
    name: "table-sort-ascending",
    component: "table",
    params: { sort: "ascending" },
  },
  {
    name: "table-sort-descending",
    component: "table",
    params: { sort: "descending" },
  },
  { name: "table-num", component: "table", params: { num: "on" } },
  { name: "table-actions", component: "table", params: { actions: "on" } },

  {
    name: "field-hint",
    component: "field",
    params: { state: "hint", required: "off" },
  },
  {
    name: "field-required",
    component: "field",
    params: { state: "hint", required: "on" },
  },
  {
    name: "field-error",
    component: "field",
    params: { state: "error", required: "on" },
  },

  {
    name: "dialog-center",
    component: "dialog",
    params: { open: "on", placement: "center" },
    shot: "page",
  },
  {
    name: "dialog-sm",
    component: "dialog",
    params: { open: "on", size: "sm" },
    shot: "page",
  },
  {
    name: "dialog-lg",
    component: "dialog",
    params: { open: "on", size: "lg" },
    shot: "page",
  },
  {
    name: "dialog-start",
    component: "dialog",
    params: { open: "on", placement: "start" },
    shot: "page",
  },
  {
    name: "dialog-end",
    component: "dialog",
    params: { open: "on", placement: "end" },
    shot: "page",
  },
  {
    name: "dialog-bottom",
    component: "dialog",
    params: { open: "on", placement: "bottom" },
    shot: "page",
  },

  {
    name: "popover-bottom",
    component: "popover",
    params: { open: "on", placement: "bottom" },
    shot: "page",
  },
  {
    name: "popover-bottom-end",
    component: "popover",
    params: { open: "on", placement: "bottom-end" },
    shot: "page",
  },
  {
    name: "popover-top",
    component: "popover",
    params: { open: "on", placement: "top" },
    shot: "page",
  },
  {
    name: "popover-top-end",
    component: "popover",
    params: { open: "on", placement: "top-end" },
    shot: "page",
  },
  {
    name: "popover-left",
    component: "popover",
    params: { open: "on", placement: "left" },
    shot: "page",
  },
  {
    name: "popover-right",
    component: "popover",
    params: { open: "on", placement: "right" },
    shot: "page",
  },

  {
    name: "dropdown-bottom",
    component: "dropdown",
    params: { open: "on", placement: "bottom" },
    shot: "page",
  },
  {
    name: "dropdown-bottom-end",
    component: "dropdown",
    params: { open: "on", placement: "bottom-end" },
    shot: "page",
  },
  {
    name: "dropdown-top",
    component: "dropdown",
    params: { open: "on", placement: "top" },
    shot: "page",
  },
  {
    name: "dropdown-top-end",
    component: "dropdown",
    params: { open: "on", placement: "top-end" },
    shot: "page",
  },
  {
    name: "dropdown-left",
    component: "dropdown",
    params: { open: "on", placement: "left" },
    shot: "page",
  },
  {
    name: "dropdown-right",
    component: "dropdown",
    params: { open: "on", placement: "right" },
    shot: "page",
  },

  {
    name: "toast-info",
    component: "toast",
    params: { tone: "info" },
    shot: "page",
  },
  {
    name: "toast-ok",
    component: "toast",
    params: { tone: "ok" },
    shot: "page",
  },
  {
    name: "toast-warn",
    component: "toast",
    params: { tone: "warn" },
    shot: "page",
  },
  {
    name: "toast-danger",
    component: "toast",
    params: { tone: "danger" },
    shot: "page",
  },
  {
    name: "toast-bottom-center",
    component: "toast",
    params: { placement: "bottom-center" },
    shot: "page",
  },
  {
    name: "toast-top-start",
    component: "toast",
    params: { placement: "top-start" },
    shot: "page",
  },
  {
    name: "toast-no-action",
    component: "toast",
    params: { action: "off" },
    shot: "page",
  },

  {
    name: "accordion-first",
    component: "accordion",
    params: { open: "first" },
  },
  { name: "accordion-none", component: "accordion", params: { open: "none" } },
  { name: "accordion-all", component: "accordion", params: { open: "all" } },

  { name: "empty-plain", component: "empty", params: { place: "plain" } },
  {
    name: "empty-text-only",
    component: "empty",
    params: { icon: "off", action: "off" },
  },
  { name: "empty-table", component: "empty", params: { place: "table" } },

  { name: "card-full", component: "card" },
  {
    name: "card-text-only",
    component: "card",
    params: { image: "off", meta: "off", actions: "off" },
  },

  { name: "prose-article", component: "prose", params: { sample: "article" } },
  { name: "prose-alerts", component: "prose", params: { sample: "alerts" } },
  { name: "prose-code", component: "prose", params: { sample: "code" } },

  { name: "avatar-sm", component: "avatar", params: { size: "sm" } },
  { name: "avatar-md", component: "avatar", params: { size: "md" } },
  { name: "avatar-lg", component: "avatar", params: { size: "lg" } },

  {
    name: "splash-open",
    component: "splash",
    params: { open: "on" },
    shot: "page",
  },

  { name: "input-default", component: "input", params: { state: "default" } },
  { name: "input-error", component: "input", params: { state: "error" } },

  {
    name: "textarea-default",
    component: "textarea",
    params: { state: "default" },
  },
  { name: "textarea-error", component: "textarea", params: { state: "error" } },
  {
    name: "textarea-disabled",
    component: "textarea",
    params: { state: "disabled" },
  },

  { name: "select-default", component: "select", params: { state: "default" } },
  { name: "select-error", component: "select", params: { state: "error" } },
  {
    name: "select-disabled",
    component: "select",
    params: { state: "disabled" },
  },

  { name: "checkbox-off", component: "checkbox", params: { checked: "off" } },
  { name: "checkbox-on", component: "checkbox", params: { checked: "on" } },
  {
    name: "checkbox-mixed",
    component: "checkbox",
    params: { checked: "mixed" },
  },
  {
    name: "checkbox-disabled",
    component: "checkbox",
    params: { disabled: "on" },
  },

  { name: "radio-column", component: "radio", params: { direction: "column" } },
  { name: "radio-row", component: "radio", params: { direction: "row" } },
  { name: "radio-disabled", component: "radio", params: { disabled: "on" } },

  { name: "switch-off", component: "switch", params: { checked: "off" } },
  { name: "switch-on", component: "switch", params: { checked: "on" } },
  { name: "switch-disabled", component: "switch", params: { disabled: "on" } },
];

// Markdown → HTML for <mk-prose>, as a page that uses mono-kit would write it. mono-kit itself
// does not bundle marked or Shiki: the page brings them, and <mk-prose> styles what they write.
//   npm install marked marked-alert shiki
// - marked (GFM is on by default) writes tables, task lists, ~~strikethrough~~ and the rest.
// - marked-alert turns "> [!NOTE]" and the other GFM alerts into div.markdown-alert.
// - Shiki highlights fenced code with the CSS variables theme. variablePrefix: '--code-' makes
//   its colors the --code-* variables that <mk-prose> and <mk-code> set from the tokens.
// Shiki is imported piece by piece (core, the JavaScript regex engine, each language), and only
// when the Markdown has a fenced code block. marked does not sanitize HTML: run untrusted
// Markdown through a sanitizer such as DOMPurify before putting it in the page.
import { Marked } from "marked";
import markedAlert from "marked-alert";
import type { HighlighterCore } from "shiki/core";

const THEME = "mono-kit";
let highlighter: Promise<HighlighterCore> | undefined;

/** Loads Shiki once, the first time a code block needs it. */
function loadHighlighter(): Promise<HighlighterCore> {
  highlighter ??= (async () => {
    const [
      { createHighlighterCore, createCssVariablesTheme },
      { createJavaScriptRegexEngine },
    ] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ]);
    return createHighlighterCore({
      themes: [
        createCssVariablesTheme({ name: THEME, variablePrefix: "--code-" }),
      ],
      langs: [
        import("shiki/langs/html.mjs"),
        import("shiki/langs/css.mjs"),
        import("shiki/langs/javascript.mjs"),
        import("shiki/langs/typescript.mjs"),
        import("shiki/langs/go.mjs"),
        import("shiki/langs/rust.mjs"),
        import("shiki/langs/moonbit.mjs"),
        import("shiki/langs/shellscript.mjs"),
        import("shiki/langs/python.mjs"),
      ],
      engine: createJavaScriptRegexEngine(),
    });
  })();
  return highlighter;
}

/** True when the Markdown has a fenced code block (``` or ~~~). */
const hasFence = (md: string) => /^ {0,3}(`{3,}|~{3,})/m.test(md);

/** Markdown to HTML. Fenced code in a loaded language is highlighted; other code stays plain. */
export async function renderMarkdown(md: string): Promise<string> {
  const shiki = hasFence(md) ? await loadHighlighter() : undefined;
  const marked = new Marked(markedAlert(), {
    renderer: {
      code({ text, lang }) {
        if (!shiki || !lang || !shiki.getLoadedLanguages().includes(lang)) {
          return false;
        }
        return shiki.codeToHtml(text, { lang, theme: THEME });
      },
    },
  });
  return marked.parse(md, { async: false });
}

/** One snippet for <mk-code>: Shiki's inline structure is the colored spans without a <pre>. */
export async function highlightInline(
  code: string,
  lang: string,
): Promise<string> {
  return (await loadHighlighter()).codeToHtml(code, {
    lang,
    theme: THEME,
    structure: "inline",
  });
}

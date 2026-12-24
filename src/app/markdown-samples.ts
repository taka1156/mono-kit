// Markdown for the catalog's Markdown story. Each sample is rendered by renderMarkdown
// (markdown.ts) into <mk-prose>.
const fence = '```';

export const samples: Record<string, string> = {
  article: `## はじめに

この文章は Markdown から作った本文です。[サンプルのリンク](https://example.com/) と \`npm install\` のような短いコード、~~取り消した文~~も書けます。

### やること

- [x] marked を入れる
- [x] marked-alert を入れる
- [ ] Shiki で使う言語を選ぶ

| 項目 | 役目 |
| --- | --- |
| marked | Markdown を HTML にする |
| marked-alert | GFM のアラートを作る |
| Shiki | コードに色を付ける |

> [!TIP]
> 見た目は mk-prose が付けるので、変換した HTML を中に入れるだけです。

<details open>
<summary>Shiki はいつ読み込まれますか</summary>

コードブロックがあるときだけ読み込みます。

</details>

${fence}ts
import { Marked } from 'marked';

// 見出しを 1 つ変換する
const html = new Marked().parse('## hello');
${fence}
`,
  alerts: `> [!NOTE]
> 読み飛ばしてもよい補足です。

> [!TIP]
> 知っておくと便利なことです。

> [!IMPORTANT]
> 目的を果たすのに要ることです。

> [!WARNING]
> 問題を避けるために、すぐ気にかけてほしいことです。

> [!CAUTION]
> 操作の結果、危ないことが起きるおそれがあります。
`,
  code: `${fence}html
<a href="https://example.com/">リンク</a>
${fence}

${fence}css
.note { color: var(--accent); }
${fence}

${fence}javascript
const items = [1, 2, 3].map((n) => n * 2);
${fence}

${fence}typescript
type Item = { id: number; name: string };
${fence}

${fence}go
func main() { fmt.Println("hello") }
${fence}

${fence}rust
fn main() { println!("hello"); }
${fence}

${fence}moonbit
fn main { println("hello") }
${fence}

${fence}shellscript
npm install marked marked-alert shiki # 使う側で入れる
${fence}

${fence}python
def greet(name: str) -> str: return f"hello {name}"
${fence}
`,
};

/** The snippet that the Code block story highlights with Shiki. */
export const codeSnippet = `import { Hono } from 'hono'
const app = new Hono()
app.get('/', (c) => c.text('ok')) // ヘルスチェック
export default app`;

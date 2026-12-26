---
name: commit
description: >
  Create git commits that follow this repository's commit convention
  (English, Conventional Commits style). Use when: the user asks to commit,
  write a commit message, split changes into commits, or says "コミットして".
---

# Commit

Commit messages follow the Conventional Commits style used in this repo's history.
No hook or linter checks them, so check the message against the rules below yourself.

## Message Format

```
<type>(<scope>): <subject>

<body>

<trailers>
```

Only `<type>: <subject>` is required.

- **Scope** (optional): the app, page or component the change is limited to, e.g. `frontend`, `kit`, `catalog`, `mk-link-card`. Reuse a scope from `git log` when one fits; omit it for changes across the repo.
- **Subject**: at most 100 characters.
- **Body** (optional): add it when the subject alone does not explain what changed or why. Write it in English, wrapped at about 100 columns.
- **Trailers**: keep the default `Co-Authored-By:` attribution, separated by a blank line.

## Types

Pick exactly one. If a change spans several types, split it into multiple commits.

| type       | Use for                                                   |
| ---------- | --------------------------------------------------------- |
| `feat`     | New feature (機能追加)                                    |
| `fix`      | Bug fix (バグの修正)                                      |
| `docs`     | Documentation only (ドキュメントのみの変更)               |
| `style`    | Formatting only, no behavior change (見た目だけの変更)    |
| `refactor` | Code change that is neither a fix nor a feature           |
| `test`     | Add or fix tests                                          |
| `build`    | Build setup and package structure                         |
| `ci`       | GitHub Actions workflows                                  |
| `chore`    | Tooling, libraries, config (補助ツールやライブラリの変更) |

## Subject Style

- Write in **English**, matching existing history, even when the user asks in Japanese.
- Describe what changed (and why, if it fits) in one phrase, starting with a lowercase imperative verb (`add`, `fix`, `keep`, `rename`, ...).
- No trailing period.
- Examples from history:
  - `feat(catalog): show auto mode as a monitor icon`
  - `feat: add a favicon and an apple-touch-icon to the catalog`
  - `fix: center the details title with align-content instead of a 1lh padding`
  - `refactor: rename apps/catalog to apps/frontend and apps/worker to apps/backend`
  - `test: retake the light baselines that the new cyan light value changed`
  - `chore: rename root scripts to match apps/frontend and apps/backend`

## Procedure

1. **Inspect**: run `git status --short`, `git diff`, and `git diff --cached`. Check the current branch.
   - If on `master`, stop and ask the user before committing (suggest creating a branch).
2. **Group**: classify changes by type. If they span multiple types or unrelated topics, propose a split.
   - Do not stage files that look unrelated to the current task (e.g. unexpected deletions) without asking.
3. **Propose**: show the user, for each commit, the files to stage and the exact message. Wait for approval (see AGENTS.md).
4. **Stage**: `git add <explicit paths>`. Avoid `git add -A` / `git add .`.
5. **Commit**: `git commit -m "<type>(<scope>): <subject>"`, with a further `-m` for the body and another for the trailers.
   - Run each commit as a separate command; piping `git commit` into `tail` hides failures and lets later `git add`s pile into the next commit.
6. **Report**: show `git log --oneline -n <count>` for the created commits.

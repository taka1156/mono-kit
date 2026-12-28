// Checks on the generated files. Each returns error messages.
import type { KitData } from "./kit.ts";

const allTags = (d: KitData) =>
  d.components.flatMap((c) => c.api.map((a) => a.tag));

/** Every tag appears in catalog.md, examples.md, custom-elements.json and the declaration files. */
export function checkFiles(
  d: KitData,
  files: Record<string, string>,
): Array<string> {
  const errors: Array<string> = [];
  for (const f of [
    "catalog.md",
    "examples.md",
    "custom-elements.json",
    "index.d.ts",
    "hono.d.ts",
  ]) {
    for (const t of allTags(d)) {
      if (!files[f]?.includes(t)) {
        errors.push(`${f} に ${t} がない`);
      }
    }
  }
  return errors;
}

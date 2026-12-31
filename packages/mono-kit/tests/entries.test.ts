/// <reference types="vite-plus/client" />
import { describe, expect, it, vi } from "vite-plus/test";

const entries = import.meta.glob<unknown>("../src/entries/mk-*.ts");
const sources = import.meta.glob<string>("../src/components/mk-*/*.ts", {
  eager: true,
  import: "default",
  query: "?raw",
});

const definePattern = /defineElement\(\s*"(?<tag>mk-[a-z-]+)"/gu;

const tagsOf = (name: string): Array<string> =>
  Object.entries(sources)
    .filter(([path]) => path.startsWith(`../src/components/${name}/`))
    .flatMap(([, source]) =>
      [...source.matchAll(definePattern)].map(
        (match) => match.groups?.["tag"] ?? "",
      ),
    )
    .sort();

const entryNames = Object.keys(entries)
  .map((path) => path.replace("../src/entries/", "").replace(".ts", ""))
  .sort();
const allTags = new Set(entryNames.flatMap((name) => tagsOf(name)));

const tagsDefinedBy = async (
  load: () => Promise<void>,
): Promise<Array<string>> => {
  vi.resetModules();
  const get = vi.spyOn(customElements, "get");
  await load();
  const tags = new Set(
    get.mock.calls.map(([tag]) => tag).filter((tag) => allTags.has(tag)),
  );
  get.mockRestore();
  return [...tags].sort();
};

describe("per-component entries", () => {
  it("has an entry for every component directory", () => {
    const directories = [
      ...new Set(Object.keys(sources).map((path) => path.split("/")[3] ?? "")),
    ].sort((a, b) => a.localeCompare(b));
    expect(entryNames).toStrictEqual(directories);
  });

  it.each(entryNames)(
    "%s registers its own tags and no others",
    async (name) => {
      const load = entries[`../src/entries/${name}.ts`];
      if (load === undefined) {
        throw new Error(`missing entry ${name}`);
      }
      expect(
        await tagsDefinedBy(async () => {
          await load();
        }),
      ).toStrictEqual(tagsOf(name));
      for (const tag of tagsOf(name)) {
        expect(customElements.get(tag), tag).toBeDefined();
      }
    },
  );

  it("loads the root entry and the per-component entries together without throwing", async () => {
    const first = customElements.get("mk-button");
    await expect(
      tagsDefinedBy(async () => {
        await import("../src/components/index");
      }),
    ).resolves.toStrictEqual([...allTags].sort());
    await expect(
      tagsDefinedBy(async () => {
        await import("../src/entries/mk-button");
      }),
    ).resolves.toStrictEqual(["mk-button"]);
    expect(customElements.get("mk-button")).toBe(first);
  });
});

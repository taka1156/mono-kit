import { describe, expect, it } from "vite-plus/test";
import "../src/components/mk-toc/mk-toc";
import type { MkTocEvents } from "../src/components/mk-toc/mk-toc";
import { collect } from "./collect";

const frame = async (): Promise<void> => {
  await new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
};

describe("mk-toc events", () => {
  it("fires mk-change with the { href } of the heading that has passed the line", async () => {
    const changes = collect("mk-change");
    document.body.innerHTML = `<h2 id="intro">Intro</h2>
      <mk-toc><a href="#intro">Intro</a></mk-toc>`;
    const toc = document.querySelector("mk-toc");
    await toc?.updateComplete;
    window.dispatchEvent(new Event("scroll"));
    await frame();
    expect(changes).toStrictEqual<Array<MkTocEvents["mk-change"]>>([
      { href: "#intro" },
    ]);
    const heading = document.createElement("h2");
    heading.id = "setup";
    document.body.append(heading);
    const link = document.createElement("a");
    link.href = "#setup";
    toc?.append(link);
    window.dispatchEvent(new Event("scroll"));
    await frame();
    expect(changes).toStrictEqual<Array<MkTocEvents["mk-change"]>>([
      { href: "#intro" },
      { href: "#setup" },
    ]);
  });
});

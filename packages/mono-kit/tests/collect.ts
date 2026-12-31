import { onTestFinished } from "vite-plus/test";

export const collect = (name: `mk-${string}`): Array<unknown> => {
  const details: Array<unknown> = [];
  const listener = (e: Event): void => {
    details.push("detail" in e ? e.detail : undefined);
  };
  document.addEventListener(name, listener);
  onTestFinished(() => {
    document.removeEventListener(name, listener);
  });
  return details;
};

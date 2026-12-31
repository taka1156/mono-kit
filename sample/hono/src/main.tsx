import "mono-kit/tokens.css";
import "./main.css";
import { render, useState } from "hono/jsx/dom";
import { MkButton, MkTab, MkTabs } from "mono-kit/hono";

const tabs = ["One", "Two", "Three"];

const App = () => {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  return (
    <main>
      <h1>mono-kit Hono サンプル</h1>
      <MkTabs
        label="Views"
        onChange={(event) => {
          setIndex(event.detail.index);
        }}
      >
        {tabs.map((tab, i) => (
          <MkTab key={tab} selected={i === index}>
            {tab}
          </MkTab>
        ))}
      </MkTabs>
      <p>選択中のタブ：{tabs[index]}</p>
      <MkButton
        variant="primary"
        onClick={() => {
          setCount((value) => value + 1);
        }}
      >
        クリック
      </MkButton>
      <p>クリック回数：{count}</p>
    </main>
  );
};

const root = document.getElementById("root");
if (root) {
  render(<App />, root);
}

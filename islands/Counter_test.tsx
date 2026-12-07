import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { renderToString } from "preact-render-to-string";
import Counter from "./Counter.tsx";

test("Counter - Renders initial count and increment/decrement buttons", () => {
  const count = signal(42);
  const vnode = <Counter count={count} />;
  const html = renderToString(vnode);

  expect(html.includes("42")).toBe(true);
  expect(html.includes('id="decrement"')).toBe(true);
  expect(html.includes('id="increment"')).toBe(true);
});

test("Counter - Signal values update when mutated", () => {
  const count = signal(0);
  expect(count.value).toBe(0);

  count.value += 1;
  expect(count.value).toBe(1);

  count.value -= 5;
  expect(count.value).toBe(-4);
});

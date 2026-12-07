import { expect, test } from "bun:test";
import { renderToString } from "preact-render-to-string";
import { AboutPage, App, HomePage } from "@/src/App.tsx";

test("Pages - Home page renders title and participant structure", () => {
  const html = renderToString(<HomePage />);

  expect(html.includes("Counter Fresh")).toBe(true);
  expect(html.includes("participantList")).toBe(true);
  expect(html.includes("addParticipant")).toBe(true);
});

test("Pages - About page renders description and countdown", () => {
  const html = renderToString(<AboutPage />);

  expect(html.includes("About")).toBe(true);
  expect(
    html.includes(
      "This Application is a simple counter with an animated experience",
    ),
  ).toBe(true);
  expect(html.includes("Countdown:")).toBe(true);
});

test("Pages - App renders background and home route by default", () => {
  const html = renderToString(<App pathname="/" />);

  expect(html.includes("<canvas")).toBe(true);
  expect(html.includes("Counter Fresh")).toBe(true);
});

import { render } from "preact";
import "../assets/styles.css";
import { App } from "./App.tsx";

const root = document.getElementById("app");
if (root) {
  render(<App />, root);
}

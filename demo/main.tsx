import React from "react";
import ReactDOM from "react-dom/client";
import "../src/styles/index.css";
import { DemoApp } from "./App";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <DemoApp />
  </React.StrictMode>,
);

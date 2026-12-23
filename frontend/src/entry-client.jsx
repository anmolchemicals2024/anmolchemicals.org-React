import React from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles/original-pages.css";
import "./styles/migration.css";
import "./styles/fidelity.css";
const node = document.getElementById("initial-data");
const initial = node ? JSON.parse(node.textContent) : undefined;
const tree = (
  <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
    <App initial={initial} />
  </BrowserRouter>
);
if (initial) hydrateRoot(document.getElementById("root"), tree);
else createRoot(document.getElementById("root")).render(tree);

import "./styles/product-enquiry.css";

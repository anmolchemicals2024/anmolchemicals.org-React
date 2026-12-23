import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { headMarkup } from "./utils/seo";
export function render(url, initial, { base = "/", siteUrl = "" }) {
  return {
    html: renderToString(
      <StaticRouter location={(base === "/" ? "" : base) + url} basename={base}>
        <App initial={initial} siteUrl={siteUrl} />
      </StaticRouter>,
    ),
    head: headMarkup(initial, url, siteUrl),
  };
}

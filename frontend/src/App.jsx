import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import SiteLayout from "./layouts/SiteLayout";
import Home, { HomeHero } from "./pages/Home";
import { Products, Category, Product } from "./pages/Catalog";
import {
  About,
  Vision,
  Contact,
  Career,
  Events,
  Dmf,
  Blogs,
  Blog,
  NotFound,
} from "./pages/Content";
import { api } from "./services/api";
import { headMarkup } from "./utils/seo";
import { TitleBar, Rich } from "./components/Common";
const LegacyProduct = ({ data }) => (
  <>
    <TitleBar title="Product Details" />
    <Rich html={data.html} />
  </>
);
const components = {
  home: Home,
  about: About,
  vision: Vision,
  products: Products,
  category: Category,
  subcategory: Category,
  product: Product,
  contact: Contact,
  career: Career,
  events: Events,
  dmf: Dmf,
  blogs: Blogs,
  blog: Blog,
  "legacy-product": LegacyProduct,
};
export default function App({ initial, siteUrl = "" }) {
  const location = useLocation(),
    url = location.pathname + location.search,
    first = useRef(true),
    [page, setPage] = useState(initial),
    [site, setSite] = useState(initial?.site || {}),
    [busy, setBusy] = useState(!initial),
    [error, setError] = useState("");
  useEffect(() => {
    if (first.current && initial) {
      first.current = false;
      return;
    }
    first.current = false;
    const controller = new AbortController();
    setBusy(true);
    setError("");
    api("page?url=" + encodeURIComponent(url), { signal: controller.signal })
      .then(setPage)
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [url]);
  useEffect(() => {
    if (initial?.site?.settings) return;
    api("site")
      .then(setSite)
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (!page || busy) return;
    document.querySelectorAll("[data-anmol-meta]").forEach((n) => n.remove());
    document.head.insertAdjacentHTML(
      "beforeend",
      headMarkup(
        page,
        url,
        siteUrl ||
          window.location.origin +
            (import.meta.env.BASE_URL === "/"
              ? ""
              : import.meta.env.BASE_URL.replace(/\/$/, "")),
      ),
    );
  }, [page, busy, url, siteUrl]);
  useEffect(() => {
    if (busy) return;
    if (location.hash) {
      requestAnimationFrame(() =>
        document
          .getElementById(decodeURIComponent(location.hash.slice(1)))
          ?.scrollIntoView({ behavior: "smooth" }),
      );
    } else window.scrollTo(0, 0);
  }, [url, location.hash, busy]);
  useEffect(() => {
    api("visits", { method: "POST", headers: { "X-Anmol-Form": "1" } }).catch(
      () => {},
    );
  }, []);
  if (page?.status === 404 && !busy && !error)
    return (
      <div className="route-404">
        <NotFound />
      </div>
    );
  const Page = components[page?.route?.kind],
    routeClass =
      {
        home: "index",
        about: "about-us",
        vision: "mission_vision",
        products: "all-products",
        product: "product-detail",
        contact: "contact-us",
        events: "exhibitionevents",
        blogs: "blog-home",
        blog: "blog-view-page",
      }[page?.route?.kind] ||
      page?.route?.kind ||
      "";
  return (
    <div className={"route-" + routeClass}>
      <SiteLayout
        site={site}
        hero={
          !busy && !error && page?.route?.kind === "home" ? (
            <HomeHero data={page.data} />
          ) : null
        }
      >
        {busy ? (
          <main className="container section-lg" aria-live="polite">
            Loading…
          </main>
        ) : error ? (
          <main className="container section-lg">
            <h1>Service temporarily unavailable</h1>
            <p role="alert">{error}</p>
            <button onClick={() => window.location.reload()}>Try again</button>
          </main>
        ) : Page ? (
          <Page key={url} data={page.data} site={site} />
        ) : (
          <NotFound />
        )}
      </SiteLayout>
    </div>
  );
}

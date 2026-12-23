import * as content from "../models/contentModel.js";
import { readFileSync } from "node:fs";
export const pageAliases = {
  "/": "home",
  "/index.php": "home",
  "/index.html": "home",
  "/about-us.php": "about",
  "/about-us": "about",
  "/mission_vision.php": "vision",
  "/mission-vision": "vision",
  "/all-products.php": "products",
  "/all-products": "products",
  "/dmf.php": "dmf",
  "/dmf": "dmf",
  "/career.php": "career",
  "/career": "career",
  "/contact-us.php": "contact",
  "/contact-us": "contact",
  "/exhibitionevents.php": "events",
  "/exhibitionevents": "events",
  "/blog-home.php": "blogs",
  "/blog": "blogs",
  "/blog-view-page.php": "blog",
  "/category.php": "category",
  "/subcategory.php": "subcategory",
  "/product-detail.php": "product",
};
export function resolvePage(url) {
  const parsed = new URL(url, "http://local"),
    pathname = parsed.pathname.replace(/\/$/, "") || "/",
    params = Object.fromEntries(parsed.searchParams);
  let kind = pageAliases[pathname],
    slug = params.slug || "";
  if (pathname === "/common/ph-aluminium-ammonium-sulphate-usp.php")
    kind = "legacy-product";
  const match = pathname.match(/^\/(category|subcategory|product)\/([^/]+)$/);
  if (match) {
    kind = match[1];
    try {
      slug = decodeURIComponent(match[2]);
    } catch {
      kind = "404";
    }
  }
  return { kind: kind || "404", slug, params };
}
export async function loadPage(url) {
  const route = resolvePage(url);
  let data;
  switch (route.kind) {
    case "legacy-product":
      data = {
        html: JSON.parse(
          readFileSync(
            new URL("../config/legacy-product.json", import.meta.url),
            "utf8",
          ),
        ),
        seo: { meta_title: "Pharmacuticals" },
      };
      break;
    case "home":
      data = await content.homeData();
      break;
    case "about":
      data = await content.aboutData();
      break;
    case "vision":
      data = await content.visionData();
      break;
    case "products":
      data = {
        categories: await content.query("getActiveMainCategories"),
        seo: await content.pageSeo("products"),
      };
      break;
    case "category":
    case "subcategory":
      data = await content.categoryData(
        route.slug,
        route.params,
        route.kind === "subcategory",
      );
      break;
    case "product":
      data = await content.productData(route.slug, route.params);
      break;
    case "contact":
      data = await content.contactData();
      break;
    case "career":
      data = await content.careerData();
      break;
    case "events":
      data = await content.eventsData(route.params.slug);
      break;
    case "blogs":
      data = await content.blogsData();
      break;
    case "blog":
      data = await content.blogData(route.slug);
      break;
    case "dmf":
      data = await content.dmfData();
      break;
    default:
      return {
        route,
        data: {
          seo: {
            meta_title: "404 - Page Not Found | Anmol Chemicals",
            robots_index: 0,
          },
        },
        status: 404,
      };
  }
  return { route, data, status: 200 };
}

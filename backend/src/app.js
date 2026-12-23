import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { serverRoot, mountPath, siteUrl } from "./config/env.js";
import { api } from "./routes/apiRoutes.js";
import { loadPage, resolvePage } from "./controllers/pageController.js";
import { siteData, query } from "./models/contentModel.js";
import { escape } from "./services/mail.js";
export async function createApp({ renderPages = true } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(
    helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }),
  );
  app.use(
    cookieParser(process.env.SESSION_SECRET || randomBytes(32).toString("hex")),
  );
  app.use(express.json({ limit: "32kb" }));
  app.use(express.urlencoded({ extended: false, limit: "32kb" }));
  app.use(mountPath + "/api", api);
  const legacy = {
    "/contact-submit.php": ["POST", "/api/contact"],
    "/career-apply.php": ["POST", "/api/career-applications"],
    "/product-enquiry-submit.php": ["POST", "/api/product-enquiries"],
    "/search-products.php": ["GET", "/api/search"],
    "/product-search.php": ["GET", "/api/product-search"],
    "/load-more-blogs.php": ["GET", "/api/blogs"],
    "/visit.php": ["POST", "/api/visits"],
  };
  for (const [url, [method, target]] of Object.entries(legacy))
    app.all(mountPath + url, (req, res, next) => {
      if (req.method !== method)
        return res
          .set("Allow", method)
          .status(405)
          .json({ success: false, message: "Invalid request." });
      req.url =
        target.replace("/api", "") +
        (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "");
      api(req, res, next);
    });
  const assets = path.resolve(serverRoot, "../client/public/assets");
  app.use(
    mountPath + "/assets",
    express.static(assets, { dotfiles: "deny", index: false }),
  );
  for (const folder of ["images", "css", "fonts", "light-box-image", "job"])
    app.use(
      mountPath + "/" + folder,
      express.static(path.join(assets, folder), {
        dotfiles: "deny",
        index: false,
      }),
    );
  app.get(mountPath + "/sitemap.xml", async (req, res) => {
    const urls = [
      "/",
      "/about-us.php",
      "/mission_vision.php",
      "/all-products.php",
      "/dmf.php",
      "/career.php",
      "/contact-us.php",
      "/exhibitionevents.php",
      "/blog-home.php",
    ];
    for (const c of await query("getActiveCategories"))
      urls.push(
        (c.parent_ids || c.parent_id ? "/subcategory/" : "/category/") +
          encodeURIComponent(c.slug),
      );
    for (const p of await query("getAllActiveProductsWithLinks"))
      if (p.category_slug)
        urls.push(
          "/product/" +
            encodeURIComponent(p.slug) +
            "?category=" +
            encodeURIComponent(p.category_slug),
        );
    res
      .type("application/xml")
      .send(
        '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          urls
            .map((u) => "<url><loc>" + escape(siteUrl + u) + "</loc></url>")
            .join("") +
          "</urlset>",
      );
  });
  if (renderPages) {
    const production = process.env.NODE_ENV === "production";
    let vite;
    if (!production) {
      const { createServer } = await import("vite");
      vite = await createServer({
        root: path.resolve(serverRoot, "../client"),
        base: (mountPath || "") + "/",
        server: { middlewareMode: true },
        appType: "custom",
      });
      app.use(vite.middlewares);
    } else
      app.use(
        mountPath,
        express.static(path.resolve(serverRoot, "../client/dist"), {
          index: false,
          dotfiles: "deny",
        }),
      );
    app.use(async (req, res, next) => {
      if (!["GET", "HEAD"].includes(req.method))
        return res
          .status(405)
          .set("Allow", "GET, HEAD")
          .send("Method not allowed.");
      if (
        mountPath &&
        !req.path.startsWith(mountPath + "/") &&
        req.path !== mountPath
      )
        return res.status(404).send("Page not found.");
      const local = req.originalUrl.slice(mountPath.length) || "/";
      if (
        /\.(?:css|js|map|png|webp|jpg|jpeg|svg|woff2?|ttf|pdf|docx?)($|\?)/i.test(
          local,
        )
      )
        return res.status(404).send("File not found.");
      try {
        let page;
        try {
          page = await loadPage(local);
        } catch (e) {
          if (e.status === 404)
            page = {
              route: { ...resolvePage(local), kind: "404" },
              data: { seo: { robots_index: 0 } },
              status: 404,
            };
          else throw e;
        }
        const site = page.status === 404 ? {} : await siteData();
        const initial = { ...page, site };
        let template = await readFile(
          path.resolve(
            serverRoot,
            production ? "../client/dist/index.html" : "../client/index.html",
          ),
          "utf8",
        );
        if (vite)
          template = await vite.transformIndexHtml(req.originalUrl, template);
        const module = production
          ? await import(
              pathToFileURL(
                path.resolve(
                  serverRoot,
                  "../client/dist/server/entry-server.js",
                ),
              ).href
            )
          : await vite.ssrLoadModule("/src/entry-server.jsx");
        const rendered = module.render(local, initial, {
          base: mountPath || "/",
          siteUrl,
        });
        const json = JSON.stringify(initial)
          .replace(/</g, "\\u003c")
          .replace(/\u2028/g, "\\u2028")
          .replace(/\u2029/g, "\\u2029");
        res
          .status(page.status)
          .type("html")
          .send(
            template
              .replace("<!--app-head-->", rendered.head)
              .replace("<!--app-html-->", rendered.html)
              .replace(
                "<!--app-data-->",
                `<script id="initial-data" type="application/json">${json}</script>`,
              ),
          );
      } catch (e) {
        if (vite) vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  }
  app.use((error, req, res, next) => {
    const status =
      error.code === "LIMIT_FILE_SIZE" || error.type === "entity.too.large"
        ? 413
        : error.code?.startsWith("LIMIT_")
          ? 422
          : error.status || 503;
    if (status >= 500)
      console.error("Request failed:", error.code || error.name);
    const message =
      status === 413
        ? "The upload is too large. Maximum resume size is 5 MB."
        : error.status
          ? error.message
          : status === 422
            ? "Invalid upload. Please try again."
            : "This service is temporarily unavailable. Please try again later.";
    const errors = error.errors || (status === 413 ? { resume: message } : {});
    if (
      req.originalUrl.includes("/api/") ||
      /\/(?:contact-submit|product-enquiry-submit|career-apply|search-products|product-search|load-more-blogs|visit)\.php(?:\?|$)/.test(
        req.originalUrl,
      )
    )
      res.status(status).json({ success: false, message, errors });
    else
      res
        .status(status)
        .type("html")
        .send(
          `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Service unavailable | Anmol Chemicals</title><main><h1>Service temporarily unavailable</h1><p>${escape(message)}</p><a href="${mountPath}/">Try again</a></main></html>`,
        );
  });
  return app;
}

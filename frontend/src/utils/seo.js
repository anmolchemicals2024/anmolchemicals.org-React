import { asset } from "./urls";
const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function metadata(page, url, siteUrl = "") {
  const data = page.data || {},
    s = data.seo || {},
    p = data.product || data.blog || {};
  const title =
    s.meta_title ||
    p.title ||
    p.product_name ||
    data.content?.main_title ||
    (page.status === 404
      ? "404 - Page Not Found"
      : "Anmol Chemicals - EXCIPIENTS PAR EXCELLENCE.");
  const absolute = (value) =>
    /^https?:\/\//i.test(value || "")
      ? value
      : siteUrl.replace(/\/$/, "") +
        "/" +
        String(value || "").replace(/^\//, "");
  const canonical = s.canonical_url || absolute(url),
    description = s.meta_description || p.short_description || "";
  const image = s.og_image || p.main_image || p.image || "",
    ogImage = image
      ? /^https?:/i.test(image)
        ? image
        : siteUrl.replace(/\/$/, "").replace(/\/$/, "") +
          asset(image).replace(
            new URL(siteUrl || "http://local").pathname.replace(/\/$/, ""),
            "",
          )
      : "";
  return {
    title,
    description,
    canonical,
    keywords: s.meta_keywords || "",
    robots:
      (Number(s.robots_index ?? 1) ? "index" : "noindex") +
      ", " +
      (Number(s.robots_follow ?? 1) ? "follow" : "nofollow"),
    ogTitle: s.og_title || title,
    ogDescription: s.og_description || description,
    ogImage,
    type: page.route?.kind === "blog" ? "article" : "website",
    card: s.twitter_card || "summary_large_image",
    schema: s.schema,
  };
}
export function headMarkup(page, url, siteUrl) {
  const m = metadata(page, url, siteUrl);
  const tag = (name, value, property = false) =>
    `<meta ${property ? "property" : "name"}="${name}" content="${escape(value)}" data-anmol-meta>`;
  let out = `<title data-anmol-meta>${escape(m.title)}</title><link rel="canonical" href="${escape(m.canonical)}" data-anmol-meta>`;
  for (const [name, value] of Object.entries({
    description: m.description,
    keywords: m.keywords,
    robots: m.robots,
    "twitter:card": m.card,
    "twitter:title": m.ogTitle,
    "twitter:description": m.ogDescription,
    "twitter:site": "@anmolchemical",
    "twitter:image": m.ogImage,
  }))
    out += tag(name, value);
  for (const [name, value] of Object.entries({
    "og:title": m.ogTitle,
    "og:description": m.ogDescription,
    "og:image": m.ogImage,
    "og:url": m.canonical,
    "og:type": m.type,
    "og:site_name": "Anmol Chemicals Private Limited",
  }))
    out += tag(name, value, true);
  if (m.schema)
    try {
      out +=
        '<script type="application/ld+json" data-anmol-meta>' +
        JSON.stringify(
          typeof m.schema === "string" ? JSON.parse(m.schema) : m.schema,
        ).replace(/</g, "\\u003c") +
        "</script>";
    } catch {}
  return out;
}

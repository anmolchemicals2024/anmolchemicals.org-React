export const base = import.meta.env.BASE_URL || "/";
export const localUrl = (path) => base + String(path || "").replace(/^\/+/, "");
export function asset(value) {
  let path = String(value || "")
    .trim()
    .replace(/\\/g, "/");
  if (!path) return "";
  if (/^(https?:\/\/|\/\/)/i.test(path)) return path;
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return "";
  path = path
    .replace(/^\/?(?:web\.anmolchemicals\.org|anmolchemicals\.org)\//, "")
    .replace(/^\/+|^\.\//g, "");
  if (path.startsWith("assets/")) return localUrl(path);
  if (path.split("/").includes("..")) return "";
  return localUrl("assets/" + path);
}
export function publicLink(value) {
  const text = String(value || "").trim();
  if (!text || /^(javascript|data|vbscript):/i.test(text)) return "#";
  if (/^(https?:|mailto:|tel:|#)/i.test(text)) return text;
  if (/^(images|job|light-box-image|fonts)\//.test(text)) return asset(text);
  return localUrl(
    text.replace(/^\/?(?:web\.anmolchemicals\.org|anmolchemicals\.org)\//, ""),
  );
}
export const categoryUrl = (c, parent) =>
  `/${parent ? "subcategory" : "category"}/${encodeURIComponent(c.slug)}${parent ? "?from=" + encodeURIComponent(parent) : ""}`;
export const productUrl = (p, category, from) =>
  `/product/${encodeURIComponent(p.slug)}?category=${encodeURIComponent(category || p.category_slug || "")}${from ? "&from=" + encodeURIComponent(from) : ""}`;

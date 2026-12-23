import { rows } from "../config/database.js";
import { mountPath } from "../config/env.js";
export const escapeLike = (value) => String(value).replace(/[\\%_]/g, "\\$&");
export async function searchProducts(term, enquiry = false) {
  const q = String(term || "")
    .replace(/[\x00-\x1f\x7f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 60);
  if (q.length < 2) return enquiry ? { items: [] } : [];
  const full = escapeLike(q);
  if (enquiry) {
    const items = await rows(
      "SELECT id,product_name,grade FROM products WHERE status='active' AND is_deleted=0 AND (product_name LIKE ? OR cas_number LIKE ?) ORDER BY (product_name LIKE ?) DESC,product_name ASC,id ASC LIMIT 15",
      ["%" + full + "%", full + "%", full + "%"],
    );
    return {
      items: items.map((p) => ({
        id: p.id,
        label: (p.product_name + " " + (p.grade || "")).trim(),
      })),
    };
  }
  const params = [],
    where = q
      .split(" ")
      .slice(0, 5)
      .map((word) => {
        const like = "%" + escapeLike(word) + "%";
        params.push(like, like, like);
        return "(p.product_name LIKE ? OR p.synonyms LIKE ? OR p.cas_number LIKE ?)";
      })
      .join(" AND ");
  params.push(full + "%", "%" + full + "%");
  const items = await rows(
    `SELECT p.product_name,p.slug,p.grade,COALESCE((SELECT c.slug FROM product_categories pc JOIN categories c ON c.id=pc.category_id WHERE pc.product_id=p.id AND c.is_deleted=0 AND c.status='active' ORDER BY (c.parent_id IS NULL AND NOT EXISTS (SELECT 1 FROM category_parents cp WHERE cp.category_id=c.id)) DESC,c.sort_order ASC,c.id ASC LIMIT 1),(SELECT c2.slug FROM categories c2 WHERE c2.id=p.category_id)) AS category_slug FROM products p WHERE p.is_deleted=0 AND p.status='active' AND ${where} ORDER BY CASE WHEN p.product_name LIKE ? THEN 0 WHEN p.product_name LIKE ? THEN 1 ELSE 2 END,p.product_name ASC,p.grade ASC LIMIT 20`,
    params,
  );
  return items.map((p) => ({
    name: p.product_name,
    grade: p.grade || "",
    url:
      mountPath +
      "/product/" +
      encodeURIComponent(p.slug) +
      (p.category_slug
        ? "?category=" + encodeURIComponent(p.category_slug)
        : ""),
  }));
}

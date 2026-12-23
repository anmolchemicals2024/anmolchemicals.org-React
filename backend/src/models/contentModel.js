import { readFileSync } from "node:fs";
import { rows } from "../config/database.js";
import { requiredRecord, HttpError } from "../utils/errors.js";
const queries = JSON.parse(
  readFileSync(new URL("../config/queries.json", import.meta.url), "utf8"),
);
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export async function query(name, params = {}) {
  const values = [];
  if (!queries[name]) throw new Error("Unknown source query");
  const sql = queries[name].replace(/:([a-z_]+)/g, (_, key) => {
    if (!(key in params)) throw new Error("Missing query parameter: " + key);
    values.push(params[key]);
    return "?";
  });
  return rows(sql, values);
}
export const one = async (name, params) => (await query(name, params))[0] || {};
export async function pageSeo(slug) {
  return (
    (
      await rows(
        "SELECT * FROM seo_metadata WHERE entity_type = 'page' AND page_slug = ? LIMIT 1",
        [slug],
      )
    )[0] || {}
  );
}
const icon = (value) =>
  /^fa fa-[a-z0-9]+(-[a-z0-9]+)*$/.test(value || "") ? value : "";
export async function siteData() {
  const settings = await one("getSiteSettings");
  for (const f of [
    "header_location_icon",
    "header_email_icon",
    "header_hotline_icon",
  ])
    settings[f] = icon(settings[f]);
  const id = settings.id || 0;
  const [emails, hotlines, socials, categories] = await Promise.all([
    query("getSiteContactItems", {
      site_setting_id: id,
      contact_type: "email",
    }),
    query("getSiteContactItems", {
      site_setting_id: id,
      contact_type: "hotline",
    }),
    query("getSiteSocialLinks", { site_setting_id: id }),
    query("getActiveMainCategories"),
  ]);
  let visitors = null;
  try {
    visitors =
      (await rows("SELECT total_visits FROM visitor_total WHERE id = 1"))[0]
        ?.total_visits ?? null;
  } catch {}
  return {
    settings,
    emails,
    hotlines,
    social_links: socials
      .map((s) => ({ ...s, icon: icon(s.icon) }))
      .filter((s) => s.icon && /^https?:\/\//i.test(s.url)),
    categories,
    visitors,
    recaptcha_site_key: process.env.RECAPTCHA_SITE_KEY || "",
  };
}
export async function visionData() {
  const content = await one("getOurVisionContent");
  return {
    content,
    items: content.id
      ? await query("getOurVisionItems", { our_vision_id: content.id })
      : [],
    seo: await pageSeo("our-vision"),
  };
}
export async function homeData() {
  const content = await one("getHomeContent"),
    id = content.id || 0;
  const [
    hero_images,
    about_descs,
    categories,
    mission_items,
    certificates,
    event_banners,
    products,
    metadata,
  ] = await Promise.all([
    query("getHomeHeroImages", { home_content_id: id }),
    query("getHomeAboutDescriptions", { home_content_id: id }),
    query("getActiveMainCategories"),
    query("getHomeMissionItems", { home_content_id: id }),
    query("getActiveCertificates"),
    query("getHomeEventBanners"),
    query("getAllActiveProductsWithLinks"),
    pageSeo("home"),
  ]);
  const popup =
    content.popup_status === "active"
      ? await one("getEventPopupBanner", { today: today() })
      : null;
  const contact = await contactData();
  return {
    content,
    hero_images,
    about_descs,
    categories,
    mission_items,
    certificates,
    event_banners,
    products,
    seo: metadata,
    event_popup: popup,
    types: contact.types,
  };
}
export async function aboutData() {
  const content = await one("getAboutUsContent");
  return {
    content,
    info_items: await query("getAboutInfoItems", {
      about_us_id: content.id || 0,
    }),
    vision: await visionData(),
    seo: await pageSeo("about-us"),
  };
}
export async function contactData(privateFields = false) {
  const content = await one("getContactPageContent");
  const types = String(content.enquiry_types || "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!privateFields) delete content.notification_email;
  return { content, types, seo: await pageSeo("contact-us") };
}
export async function careerData() {
  const content = await one("getCareerPageContent"),
    jobs = await query("getActiveCareerJobs");
  if (jobs.length) {
    const fields = await rows(
      `SELECT job_id,label,\`value\` FROM career_job_fields WHERE job_id IN (${jobs.map(() => "?").join(",")}) AND TRIM(label) <> '' AND TRIM(\`value\`) <> '' ORDER BY sort_order ASC,id ASC`,
      jobs.map((j) => j.id),
    );
    for (const job of jobs)
      job.fields = fields.filter((f) => f.job_id === job.id);
  }
  return { content, jobs, seo: await pageSeo("career") };
}
export async function categoryTrail(category, preferred) {
  const trail = [],
    seen = new Set([Number(category.id)]);
  let current = category;
  for (let guard = 0; guard < 10; guard++) {
    const parents = await query("getActiveParentCategories", {
      id: current.id,
    });
    const next =
      (guard === 0 &&
        parents.find((p) => Number(p.id) === Number(preferred))) ||
      parents[0];
    if (!next || seen.has(Number(next.id))) break;
    seen.add(Number(next.id));
    trail.unshift(next);
    current = next;
  }
  return trail;
}
async function productsByCategory(id, context = 0) {
  return query("getActiveProductsByCategory", {
    category_id: id,
    pivot_category_id: id,
    child_parent_id: id,
    use_context: context ? 1 : 0,
    context_parent_id: context,
  });
}
export async function categoryData(slug, params = {}, sub = false) {
  const category = requiredRecord(
    await one("getActiveCategoryBySlug", { slug }),
  );
  if (!sub && category.parent_id !== null)
    throw new HttpError(404, "Category not found.");
  const from = params.from
    ? await one("getActiveCategoryBySlug", { slug: params.from })
    : {};
  const trail = await categoryTrail(category, from.id);
  if (sub && !trail.length)
    throw new HttpError(404, "Main category not found.");
  const subcategories = await query("getActiveSubcategories", {
    parent_id: category.id,
  });
  for (const s of subcategories) {
    s.product_cover_image =
      (await productsByCategory(s.id, category.id)).find((p) => p.image)
        ?.image || "";
  }
  const products = await productsByCategory(
    category.id,
    sub ? trail.at(-1).id : 0,
  );
  const all = [
    ...subcategories.map((data) => ({ type: "subcategory", data })),
    ...products.map((data) => ({ type: "product", data })),
  ];
  const pages = sub ? 1 : Math.max(1, Math.ceil(all.length / 12)),
    page = Math.min(pages, Math.max(1, parseInt(params.page, 10) || 1));
  return {
    category,
    trail,
    items: sub ? all : all.slice((page - 1) * 12, page * 12),
    page,
    pages,
    seo: {
      meta_title: category.category_name + " | Anmol Chemicals Pvt. Ltd.",
      meta_description: String(category.description || "")
        .replace(/<[^>]*>/g, "")
        .slice(0, 160),
    },
  };
}
export async function productData(slug, params = {}) {
  const product = requiredRecord(
    await one("getActiveProductBySlug", {
      slug,
      category_slug: params.category || "",
    }),
  );
  const category = requiredRecord(
    await one("getActiveCategoryById", { id: product.category_id }),
  );
  const from = params.from
    ? await one("getActiveCategoryBySlug", { slug: params.from })
    : {};
  return {
    product,
    category,
    trail: await categoryTrail(category, from.id),
    attributes: await query("getProductAttributes", { product_id: product.id }),
    certificates: await query("getOtherPagesCertificates"),
    seo: await one("getProductPageSEO", { product_id: product.id }),
  };
}
export async function eventsData(slug) {
  const available = await query("getActiveEvents");
  let event = slug ? await one("getActiveEventBySlug", { slug }) : null;
  if (!event?.id) event = available[0];
  const events = event ? [event] : [];
  for (const e of events) {
    e.banner_images = await query("getEventImages", {
      event_id: e.id,
      image_type: "banner",
    });
    e.gallery_images = await query("getEventImages", {
      event_id: e.id,
      image_type: "gallery",
    });
  }
  return { events, available_events: available, seo: await pageSeo("events") };
}
export async function blogsData(params = {}) {
  const args = [today()],
    limit = 6;
  let after = "";
  if (params.date || params.id) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(params.date || "") ||
      !/^\d+$/.test(String(params.id || ""))
    )
      throw new HttpError(422, "Invalid pagination cursor.");
    after = "AND (b.publish_date < ? OR (b.publish_date = ? AND b.id < ?))";
    args.push(params.date, params.date, Number(params.id));
  }
  const result = await rows(
    `SELECT b.id,b.slug,b.title,b.short_description,b.main_image,b.image_alt,b.publish_date,a.name AS author_name FROM blogs b LEFT JOIN admin_users a ON a.id=b.created_by WHERE b.status='active' AND b.is_deleted=0 AND b.publish_date <= ? ${after} ORDER BY b.publish_date DESC,b.id DESC LIMIT 7`,
    args,
  );
  const blogs = result.slice(0, limit),
    last = blogs.at(-1);
  return {
    content: await one("getBlogPageContent"),
    certificates: await query("getOtherPagesCertificates"),
    blogs,
    has_more: result.length > limit,
    cursor: last ? { date: last.publish_date, id: last.id } : null,
    seo: await pageSeo("blog"),
  };
}
export async function blogData(slug) {
  if (!/^[a-z0-9-]{1,191}$/.test(slug))
    throw new HttpError(404, "Blog not found.");
  const blog = requiredRecord(
    await one("getActiveBlogBySlug", { slug, today: today() }),
  );
  return {
    blog,
    content: await one("getBlogPageContent"),
    seo: await one("getBlogSEO", { blog_id: blog.id }),
    certificates: await query("getOtherPagesCertificates"),
  };
}
export async function dmfData() {
  const sections = await query("getActiveDmfSections");
  if (!sections.length) return { sections: [], seo: await pageSeo("dmf") };
  const ids = sections.map((s) => s.id),
    marks = ids.map(() => "?").join(",");
  const columns = await rows(
    `SELECT id,section_id,column_name FROM dmf_section_columns WHERE section_id IN (${marks}) ORDER BY section_id ASC,sort_order ASC,id ASC`,
    ids,
  );
  const records = await rows(
    `SELECT section_id,row_data FROM dmf_section_rows WHERE section_id IN (${marks}) AND is_deleted=0 ORDER BY section_id ASC,sort_order ASC,id ASC`,
    ids,
  );
  const result = [];
  for (const section of sections) {
    const cols = columns.filter((c) => c.section_id === section.id),
      data = [];
    for (const row of records.filter((r) => r.section_id === section.id)) {
      try {
        const parsed =
          typeof row.row_data === "string"
            ? JSON.parse(row.row_data)
            : row.row_data;
        if (!parsed || typeof parsed !== "object") continue;
        data.push(
          cols.map((c) =>
            ["string", "number", "boolean"].includes(typeof parsed[c.id])
              ? String(parsed[c.id])
              : "",
          ),
        );
      } catch {}
    }
    if (cols.length && data.length)
      result.push({
        ...section,
        title: section.section_title,
        headings: cols.map((c) => c.column_name),
        rows: data,
      });
  }
  return { sections: result, seo: await pageSeo("dmf") };
}

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolvePage } from "../src/services/pages.js";
import { validateFields } from "../src/validators/forms.js";
import { validateResume } from "../src/services/uploads.js";
import { createApp } from "../src/app.js";
import { pool } from "../src/config/database.js";
import { escapeLike } from "../src/services/search.js";
const valid = {
  name: "Test Applicant",
  email: "test@example.org",
  phone: "+91 9876543210",
  company_name: "Test Company",
  message: "Test requirement",
};
test("every original public page and pretty URL resolves with its query context", () => {
  const pages = {
    "index.php": "home",
    "about-us.php": "about",
    "mission_vision.php": "vision",
    "all-products.php": "products",
    "dmf.php": "dmf",
    "career.php": "career",
    "contact-us.php": "contact",
    "exhibitionevents.php": "events",
    "blog-home.php": "blogs",
    "blog-view-page.php": "blog",
    "category.php": "category",
    "subcategory.php": "subcategory",
    "product-detail.php": "product",
  };
  for (const [url, kind] of Object.entries(pages))
    assert.equal(resolvePage("/" + url + "?slug=sample").kind, kind);
  for (const kind of ["product", "category", "subcategory"]) {
    const r = resolvePage(
      "/" + kind + "/sample?category=parent&from=grandparent&page=2",
    );
    assert.equal(r.kind, kind);
    assert.equal(r.slug, "sample");
    assert.equal(r.params.from, "grandparent");
    assert.equal(r.params.page, "2");
  }
  assert.equal(resolvePage("/not-a-page").kind, "404");
  assert.equal(resolvePage("/product/%ZZ").kind, "404");
});
test("contact validation enforces source lengths, phone and email rules", () => {
  assert.equal(validateFields(valid, "contact").name, valid.name);
  for (const patch of [
    { name: "a" },
    { email: "invalid" },
    { phone: "abc" },
    { phone: "+12345678901234567" },
    { company_name: "" },
    { message: "a".repeat(2001) },
  ])
    assert.throws(
      () => validateFields({ ...valid, ...patch }, "contact"),
      (e) => e.status === 422 && Object.keys(e.errors).length > 0,
    );
  assert.equal(
    validateFields({ ...valid, message: "" }, "contact").message,
    "",
  );
  assert.throws(
    () => validateFields({ ...valid, job_id: "2", message: "" }, "career"),
    (e) => !!e.errors.message,
  );
  assert.throws(
    () => validateFields({ ...valid, product_id: "1 OR 1=1" }, "product"),
    (e) => !!e.errors.product_id,
  );
});
test("search wildcard characters remain literal", () => {
  assert.equal(escapeLike("100%_\\"), "100\\%\\_\\\\");
});
test("resume validation rejects missing files, incorrect extensions and disguised documents", async () => {
  for (const file of [
    undefined,
    { originalname: "resume.pdf", buffer: Buffer.from("not a PDF") },
    { originalname: "resume.exe", buffer: Buffer.from("%PDF-1.7") },
    {
      originalname: "resume.docx",
      buffer: Buffer.from("PK\x03\x04not-a-word-document"),
    },
  ])
    await assert.rejects(
      validateResume(file),
      (e) => e.status === 422 && !!e.errors.resume,
    );
  const result = await validateResume({
    originalname: "../../resume.pdf",
    buffer: Buffer.from("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF"),
  });
  assert.equal(result.original, "resume.pdf");
  assert.equal(result.ext, "pdf");
});
test("API contracts, CSRF, invalid fields, size limits, missing routes and static assets", async (t) => {
  const app = await createApp({ renderPages: false });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = "http://127.0.0.1:" + server.address().port;
  let r = await fetch(base + "/api/health");
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { status: "ok" });
  r = await fetch(base + "/api/no-such-endpoint");
  assert.equal(r.status, 404);
  assert.match(r.headers.get("content-type"), /json/);
  r = await fetch(base + "/api/page?url=/not-a-page");
  assert.equal(r.status, 404);
  assert.equal((await r.json()).route.kind, "404");
  r = await fetch(base + "/api/search?q=a");
  assert.deepEqual(await r.json(), []);
  r = await fetch(base + "/api/product-search?q=a");
  assert.deepEqual(await r.json(), { items: [] });
  r = await fetch(base + "/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(r.status, 403);
  r = await fetch(base + "/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Anmol-Form": "1",
      Origin: "https://unrelated.example",
    },
    body: "{}",
  });
  assert.equal(r.status, 403);
  for (const endpoint of [
    "/api/contact",
    "/api/product-enquiries",
    "/api/career-applications",
    "/contact-submit.php",
    "/career-apply.php",
    "/product-enquiry-submit.php",
  ]) {
    r = await fetch(base + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Anmol-Form": "1" },
      body: "{}",
    });
    assert.equal(r.status, 422, endpoint);
    const data = await r.json();
    assert.equal(data.success, false);
    assert.ok(data.errors.email);
    assert.ok(!JSON.stringify(data).includes("SQL"));
  }
  r = await fetch(base + "/career-apply.php");
  assert.equal(r.status, 405);
  assert.equal(r.headers.get("allow"), "POST");
  r = await fetch(base + "/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Anmol-Form": "1" },
    body: JSON.stringify({ message: "x".repeat(40000) }),
  });
  assert.equal(r.status, 413);
  r = await fetch(base + "/assets/images/anmol.webp");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /image/);
  r = await fetch(base + "/assets/../server/.env");
  assert.equal(r.status, 404);
});
test("blog cursors are validated before accessing the database", async () => {
  const { blogsData } = await import("../src/services/content.js");
  await assert.rejects(
    blogsData({ date: "not-date", id: "1" }),
    (e) => e.status === 422,
  );
  await assert.rejects(
    blogsData({ date: "2026-12-22", id: "1 OR 1=1" }),
    (e) => e.status === 422,
  );
});
test("production SSR renders every page without a PHP runtime, preserves rich text and strips executable markup", async () => {
  const { render } = await import("../../client/dist/server/entry-server.js");
  const data = {
    content: {},
    hero_images: [],
    about_descs: [],
    categories: [],
    mission_items: [],
    certificates: [],
    event_banners: [],
    products: [],
    types: [],
    info_items: [],
    vision: { content: {}, items: [] },
    items: [],
    jobs: [],
    events: [],
    sections: [],
    blogs: [],
    blog: {
      title: "Test blog",
      content: "<p>Safe <sub>2</sub></p><script>alert(1)</script>",
    },
    product: {
      id: 1,
      product_name: "Test product",
      description: "<p>Specification <sup>2</sup></p>",
    },
    category: { id: 1, slug: "test", category_name: "Test category" },
    trail: [],
    attributes: [],
  };
  for (const kind of [
    "home",
    "about",
    "vision",
    "products",
    "category",
    "subcategory",
    "product",
    "contact",
    "career",
    "events",
    "blogs",
    "blog",
    "dmf",
  ]) {
    const result = render(
      "/",
      { route: { kind }, data, status: 200, site: {} },
      { base: "/", siteUrl: "https://example.org" },
    );
    assert.ok(result.html.length > 500, kind);
    assert.ok(!result.html.includes("<?php"));
    assert.ok(!result.html.includes("alert(1)"));
    assert.match(result.head, /<title/);
    if (kind === "product") assert.match(result.html, /<sup>2<\/sup>/);
  }
  const missing = render(
    "/missing",
    { route: { kind: "404" }, data: {}, status: 404, site: {} },
    { base: "/", siteUrl: "https://example.org" },
  );
  assert.match(missing.html, /Page Not Found/);
  assert.match(missing.head, /404/);
  const subdir = render(
    "/all-products.php",
    { route: { kind: "products" }, data, status: 200, site: {} },
    { base: "/chemicals", siteUrl: "https://example.org/chemicals" },
  );
  assert.match(subdir.html, /href="\/chemicals\/about-us.php"/);
});
test("production server serves built assets and nested missing pages with correct HTTP status", async (t) => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  const app = await createApp();
  process.env.NODE_ENV = previous;
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = "http://127.0.0.1:" + server.address().port;
  let r = await fetch(base + "/nested/missing-page");
  assert.equal(r.status, 404);
  const html = await r.text();
  assert.match(html, /Page Not Found/);
  assert.match(html, /initial-data/);
  assert.doesNotMatch(html, /<\?php/);
  const bundle = html.match(/src="([^\"]+\.js)"/)[1];
  r = await fetch(base + bundle);
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /javascript/);
  r = await fetch(base + "/assets/css/pbminfotech-base-icons.css");
  assert.equal(r.status, 200);
  assert.doesNotMatch(await r.text(), /\.\.\/font\//);
  r = await fetch(base + "/assets/missing-image.webp");
  assert.equal(r.status, 404);
  assert.doesNotMatch(await r.text(), /initial-data/);
});
test.after(async () => {
  await pool.end();
});

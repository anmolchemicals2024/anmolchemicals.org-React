import Slider from "../../components/Slider";
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Image,
  TitleBar,
  Rich,
  Gallery,
  Modal,
  Button,
  Expand,
  Carousel,
} from "../../components/Common";
import { Form } from "../../components/Forms";
import { ContactCards, Social } from "../../layouts/SiteLayout";
import { api } from "../../services/api";
import { publicLink, asset } from "../../utils/urls";
function BlogCard({ blog, site }) {
  return (
    <div className="col-md-4">
      <div className="blog-card">
        <Link
          className="blog-card-link"
          to={"/blog-view-page.php?slug=" + encodeURIComponent(blog.slug)}
          title="click to view in detail"
        >
          <Image
            src={blog.main_image}
            alt={blog.image_alt || blog.title}
            className="blog-card-image"
            loading="lazy"
          />
          <h2>{blog.short_description}</h2>
          <p className="post-info">
            Posted by {blog.author_name || "admin"} on {blog.publish_date}
          </p>
        </Link>
        <Social site={site} />
      </div>
    </div>
  );
}
function BlogCertificates({ items = [] }) {
  return items.length > 0 ? (
    <section>
      <div className="container">
        <div className="pro-right-box-cert">
          <div className="container">
            <div className="row">
              {items.map((cert) => (
                <div className="col-lg-3 col-sm-6" key={cert.id}>
                  <Image
                    src={cert.certificate_image}
                    className="img-fluid-cert"
                    alt={cert.certificate_image_alt || cert.certificate_name}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        <br />
        <br />
      </div>
    </section>
  ) : null;
}
export function Blogs({ data, site }) {
  const [items, setItems] = useState(data.blogs),
    [cursor, setCursor] = useState(data.cursor),
    [more, setMore] = useState(data.has_more),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function load() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await api("blogs?" + new URLSearchParams(cursor));
      setItems((previous) => [
        ...previous,
        ...result.blogs.filter((b) => !previous.some((p) => p.id === b.id)),
      ]);
      setCursor(result.cursor);
      setMore(result.has_more);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <TitleBar
        title={data.content.main_title || "Our Blog"}
        image={data.content.header_image}
      />
      <main className="page-content">
        <div className="blog-title text-center">
          <h2>{data.content.blog_title}</h2>
        </div>
        <div className="container">
          {!items.length && (
            <p className="text-center my-5">
              No blogs have been published yet.
            </p>
          )}
          <div className="row g-4" id="blog-card-container">
            {items.map((b) => (
              <BlogCard key={b.id} blog={b} site={site} />
            ))}
          </div>
          {more && (
            <div className="load-more-wrap">
              <Button
                className="pbmit-btn pbmit-btn-shape-round"
                onClick={load}
                disabled={busy}
              >
                {busy ? "Loading…" : "Load More"}
              </Button>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
        <BlogCertificates items={data.certificates || []} />
      </main>
    </>
  );
}
export function Blog({ data, site }) {
  const b = data.blog,
    navigate = useNavigate();
  return (
    <>
      <TitleBar
        title={data.content.main_title || "Our Blog"}
        image={data.content.header_image}
        trail={[
          { id: "blog-home", to: "/blog-home.php", category_name: "Blog Home" },
        ]}
        breadcrumbLabel="Blog Description"
      />
      <main className="page-content">
        <div className="details-container mt-5">
          <div className="container">
            <div className="row">
              <div className="col-lg-12">
                <div className="blog-detailed-wrapper">
                  <Image
                    className="blog-main-image"
                    src={b.main_image}
                    alt={b.image_alt || b.title}
                  />
                  <h2 className="blog-view-title">{b.short_description}</h2>
                  <div className="blog-content ql-snow">
                    <Rich html={b.content} className="ql-editor" />
                  </div>
                  <p className="mt-4">
                    Posted by {b.author_name || "admin"} | {b.publish_date}
                  </p>
                  <div className="row align-items-center">
                    <div className="col-6">
                      <Social site={site} />
                    </div>
                    <div className="col-6">
                      <div className="back-btn-blog float-end">
                        <button
                          type="button"
                          id="goBack"
                          onClick={() => {
                            if (window.history.length > 1) navigate(-1);
                            else navigate("/blog-home.php");
                          }}
                        >
                          Go Back
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <BlogCertificates items={data.certificates || []} />
      </main>
    </>
  );
}



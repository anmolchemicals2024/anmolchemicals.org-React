import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Image,
  TitleBar,
  Rich,
  Gallery,
  Modal,
  Button,
  Expand,
} from "../components/Common";
import { Form } from "../components/Forms";
import { categoryUrl, productUrl } from "../utils/urls";
export function Cards({ items = [], category, from }) {
  return (
    <div className="row">
      {items.map(({ type, data: c }) => {
        const link =
            type === "product"
              ? productUrl(c, category.slug, from)
              : categoryUrl(c, category?.slug),
          name = c.category_name || c.product_name;
        return (
          <div
            className={category ? "col-lg-4 col-md-6 content" : "col-md-3"}
            key={type + c.id}
          >
            <article
              className={
                "pbmit-portfolio-style-1" + (category ? " Chemical" : "")
              }
            >
              <div className="pbminfotech-post-content">
                <div className="pbmit-portfolio-img-wrapper">
                  <div className="pbmit-featured-wrapper">
                    {category ? (
                      <Image
                        src={
                          type === "subcategory"
                            ? c.product_cover_image
                            : c.image
                        }
                        className="img-fluid"
                        alt={name}
                        loading="lazy"
                      />
                    ) : (
                      <Link to={link}>
                        <Image
                          src={c.image}
                          className="img-fluid"
                          alt={name}
                          loading="lazy"
                        />
                      </Link>
                    )}
                  </div>
                  {category && (
                    <div className="pbminfotech-icon-box pbminfotech-media-link">
                      <Link to={link}>View More</Link>
                    </div>
                  )}
                </div>
                <div className="pbminfotech-box-content">
                  <div className="pbminfotech-titlebox">
                    {category ? (
                      <h3 className="pbmit-portfolio-title">
                        <Link to={link}>{name}</Link>
                      </h3>
                    ) : (
                      <h6 className="pbmit-port-cat">
                        <Link to={link} rel="tag">
                          {name}
                        </Link>
                      </h6>
                    )}
                  </div>
                </div>
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
}
export function Products({ data }) {
  return (
    <>
      <TitleBar title="OUR PRODUCTS" />
      <main className="page-content">
        <section
          className="portfolio-style-1 section-md"
          id="categories-section"
        >
          <div className="container">
            {data.categories.length ? (
              <Cards
                items={data.categories.map((c) => ({
                  type: "category",
                  data: c,
                }))}
              />
            ) : (
              <p className="text-center">
                No category available at the moment.
              </p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
export function Category({ data, site }) {
  const location = useLocation(),
    start = Math.max(1, data.page - 2),
    end = Math.min(data.pages, data.page + 2);
  const pageLink = (page) => {
    const params = new URLSearchParams(location.search);
    if (page > 1) params.set("page", page);
    else params.delete("page");
    return location.pathname + (params.size ? "?" + params : "");
  };
  const pageItem = (page) => (
    <li
      className={"page-item" + (data.page === page ? " active" : "")}
      key={page}
    >
      <Link className="page-link" to={pageLink(page)}>
        {page}
      </Link>
    </li>
  );
  return (
    <>
      <TitleBar title={data.category.category_name} trail={data.trail} />
      <main className="page-content">
        <section className="ph-wrapper">
          <div className="container">
            <div className="row">
              <div className="col-lg-3">
                <br />
                <br />
                <div className="boxy-shadow">
                  <h4>Our Product</h4>
                  <hr />
                  <ul>
                    {(site.categories || []).map((c) => (
                      <li key={c.id}>
                        <Link to={categoryUrl(c)} rel="tag">
                          {c.category_name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="col-lg-9 mt-5">
                {data.items.length ? (
                  <Cards
                    items={data.items}
                    category={data.category}
                    from={data.trail.at(-1)?.slug}
                  />
                ) : (
                  <div className="row">
                    <div className="col-12">
                      <div className="alert alert-info">
                        No subcategories or products are currently available in
                        this category.
                      </div>
                    </div>
                  </div>
                )}
                {data.pages > 1 && (
                  <nav aria-label="Page navigation" className="mt-4 mb-4">
                    <ul className="pagination justify-content-center">
                      <li
                        className={
                          "page-item" + (data.page <= 1 ? " disabled" : "")
                        }
                      >
                        <Link
                          className="page-link"
                          to={pageLink(Math.max(1, data.page - 1))}
                        >
                          « Prev
                        </Link>
                      </li>
                      {start > 1 && pageItem(1)}
                      {start > 2 && (
                        <li className="page-item disabled">
                          <span className="page-link">…</span>
                        </li>
                      )}
                      {Array.from({ length: end - start + 1 }, (_, i) =>
                        pageItem(start + i),
                      )}
                      {end < data.pages - 1 && (
                        <li className="page-item disabled">
                          <span className="page-link">…</span>
                        </li>
                      )}
                      {end < data.pages && pageItem(data.pages)}
                      <li
                        className={
                          "page-item" +
                          (data.page >= data.pages ? " disabled" : "")
                        }
                      >
                        <Link
                          className="page-link"
                          to={pageLink(Math.min(data.pages, data.page + 1))}
                        >
                          Next »
                        </Link>
                      </li>
                    </ul>
                  </nav>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
function Formula({ value }) {
  return String(value)
    .split(/((?<=[A-Za-z)\]])\d+)/)
    .map((part, i) => (/^\d+$/.test(part) ? <sub key={i}>{part}</sub> : part));
}
export function Product({ data, site }) {
  const p = data.product,
    [enquiry, setEnquiry] = useState(false),
    chain = [...data.trail, data.category],
    back = categoryUrl(data.category, data.trail.at(-1)?.slug);
  return (
    <>
      <TitleBar title={p.product_name} trail={chain} />
      <main className="page-content">
        <section className="prodct-dec-wrapper">
          <div className="container">
            <div className="row">
              <div className="col-lg-6">
                <div className="prod-desc">
                  <Image
                    src={p.image}
                    alt={p.product_name}
                    className="img-fluid img-thumbnail mx-auto"
                  />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="product-right">
                  <div className="protitl">
                    <h4>
                      {p.product_name} {p.grade}
                    </h4>
                    <hr />
                  </div>
                  <div className="pro-right-box">
                    {[
                      ["synonyms", "Synonyms"],
                      ["cas_number", "CAS Number"],
                      ["einecs_number", "EINECS Number"],
                      ["molecular_weight", "Molecular Weight"],
                      ["chemical_formula", "Chemical Formula"],
                    ]
                      .filter(([key]) => p[key])
                      .map(([key, label]) => (
                        <span className="pro-detail" key={key}>
                          <strong>{label}: </strong>
                          {key === "chemical_formula" ? (
                            <Formula value={p[key]} />
                          ) : (
                            p[key]
                          )}
                        </span>
                      ))}
                    {data.attributes.map((a, i) => (
                      <span key={i} className="pro-detail preserve-lines">
                        <strong>{a.label}: </strong>
                        {a.value}
                      </span>
                    ))}
                  </div>
                  <a
                    href="/contact-us.php#contact-form"
                    className="pro-en-enq-btn js-product-enquiry"
                    onClick={(event) => {
                      event.preventDefault();
                      setEnquiry(true);
                    }}
                  >
                    <input type="button" value="Enquire Now" />
                  </a>{" "}
                  <Link to={back}>
                    <input
                      type="button"
                      className="pro-en-bk-btn"
                      value="Back"
                    />
                  </Link>
                </div>
              </div>
            </div>
            {p.description && (
              <div className="row mt-4">
                <div className="col-12">
                  <div className="pro-right-box">
                    <Rich html={p.description} />
                  </div>
                </div>
              </div>
            )}{" "}
          </div>
        </section>
        <section>
          <div className="container">
            <div className="pro-right-box-cert">
              <div className="row">
                {data.certificates.map((cert) => (
                  <div className="col-lg-3 col-sm-6" key={cert.id}>
                    <Image
                      src={cert.certificate_image}
                      className="img-fluid-cert"
                      alt={cert.certificate_image_alt || cert.certificate_name}
                    />
                  </div>
                ))}
              </div>
            </div>
            <br />
            <br />
          </div>
        </section>
      </main>
      {enquiry && (
        <Modal
          productEnquiry
          title="Product Enquiry"
          onClose={() => setEnquiry(false)}
        >
          <Form
            kind="product"
            selectedProduct={p}
            siteKey={site.recaptcha_site_key}
          />
        </Modal>
      )}
    </>
  );
}

import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import DOMPurify from "isomorphic-dompurify";
import { asset, publicLink, categoryUrl } from "../utils/urls";
const safeStyleProperties = new Set([
  "color",
  "background-color",
  "font-size",
  "font-family",
  "font-weight",
  "font-style",
  "text-align",
  "text-decoration",
  "line-height",
  "letter-spacing",
  "vertical-align",
  "white-space",
  "border",
  "border-color",
  "border-width",
  "border-style",
  "border-collapse",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "width",
  "height",
  "max-width",
]);
DOMPurify.addHook("uponSanitizeAttribute", (_node, data) => {
  if (data.attrName !== "style") return;
  data.attrValue = data.attrValue
    .split(";")
    .filter((declaration) => {
      const colon = declaration.indexOf(":");
      if (colon < 0) return false;
      const property = declaration.slice(0, colon).trim().toLowerCase();
      const value = declaration.slice(colon + 1).trim();
      return (
        safeStyleProperties.has(property) &&
        /^[#(),.%\w\s'"+\/-]+$/.test(value) &&
        !/url|expression|javascript|@import|\\/i.test(value)
      );
    })
    .join(";");
  if (!data.attrValue) data.keepAttr = false;
});
export function Rich({ html = "", vision = false, className = "" }) {
  const safe = DOMPurify.sanitize(
    String(html),
    vision
      ? { ALLOWED_TAGS: ["strong", "br"], ALLOWED_ATTR: [] }
      : {
          ADD_TAGS: ["sub", "sup"],
          ADD_ATTR: ["target"],
          FORBID_TAGS: ["iframe", "form", "input", "style", "script"],
          FORBID_ATTR: ["srcset"],
        },
  );
  const content = safe.replace(
    /\b(src|href)="([^"]*)"/g,
    (_, attr, url) =>
      `${attr}="${attr === "src" ? asset(url) : publicLink(url)}"`,
  );
  return (
    <div
      className={"rich-text " + className}
      style={vision ? { whiteSpace: "pre-line" } : undefined}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
export function Image({ src, alt = "", ...props }) {
  const fallback = asset("images/no-image/no-image.webp");
  return (
    <img
      {...props}
      src={asset(src) || fallback}
      alt={alt}
      onError={(e) => {
        if (e.currentTarget.src.endsWith("/no-image.webp")) return;
        e.currentTarget.src = fallback;
      }}
    />
  );
}
export function Button({ children, onClick, type = "button", ...props }) {
  return (
    <button type={type} className="pbmit-btn" onClick={onClick} {...props}>
      <span>{children}</span>
    </button>
  );
}
export function TitleBar({
  title,
  image,
  trail = [],
  variant: suppliedVariant,
  breadcrumbLabel,
}) {
  const { pathname } = useLocation();
  const variant =
    suppliedVariant ||
    (pathname.includes("career")
      ? "career"
      : pathname.includes("contact")
        ? "contact"
        : pathname.includes("mission")
          ? "vision"
          : pathname.includes("about")
            ? "about"
            : "");
  return (
    <div
      className={
        "pbmit-title-bar-wrapper " +
        (!image && variant ? "pbmit-title-bar-wrapper-" + variant : "")
      }
      style={image ? { backgroundImage: `url("${asset(image)}")` } : undefined}
    >
      <div className="container">
        <div className="pbmit-title-bar-content">
          <div className="pbmit-title-bar-content-inner">
            <div className="pbmit-tbar">
              <div className="pbmit-tbar-inner container">
                <h1 className="pbmit-tbar-title">{title}</h1>
              </div>
            </div>
            <div className="pbmit-breadcrumb">
              <div className="pbmit-breadcrumb-inner">
                <span>
                  <Link to="/" className="home">
                    <span>Home</span>
                  </Link>
                </span>
                {trail.map((c, i) => (
                  <React.Fragment key={c.id}>
                    <span className="sep">
                      <i className="pbmit-base-icon-angle-double-right" />
                    </span>
                    <Link
                      to={c.to || categoryUrl(c, i ? trail[i - 1].slug : null)}
                    >
                      {c.category_name}
                    </Link>
                  </React.Fragment>
                ))}
                <span className="sep"> » </span>
                <span>
                  <span className="post-root post post-post current-item">
                    {breadcrumbLabel || title}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export function Modal({
  title,
  onClose,
  children,
  wide = false,
  titleClass = "fs-5",
  footer = false,
  imageOnly = false,
  id,
  productEnquiry = false,
}) {
  const ref = useRef();
  useEffect(() => {
    const previous = document.activeElement,
      overflow = document.body.style.overflow,
      paddingRight = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbar > 0) document.body.style.paddingRight = scrollbar + "px";
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const focusables = ref.current?.querySelectorAll(
          'a[href],button,input,select,textarea,[tabindex="0"]',
        );
        if (!focusables?.length) return;
        const first = focusables[0],
          last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [onClose]);
  if (productEnquiry)
    return (
      <div
        className="pe-overlay pe-open"
        id="pe-overlay"
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Product Enquiry"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div className="pe-dialog">
          <button
            type="button"
            className="pe-close"
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
          <h3 className="pe-title" id="pe-title">
            Product Enquiry
          </h3>
          <p className="pe-sub">
            Tell us what you need and our team will get back to you.
          </p>
          {children}
        </div>
      </div>
    );
  return (
    <>
      <div className="modal-backdrop show" />
      <div
        className="modal show"
        id={id}
        style={{ display: "block" }}
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          className={
            "modal-dialog" +
            (wide ? " modal-dialog-centered modal-xl" : "") +
            (imageOnly ? " event-popup-dialog" : "")
          }
        >
          <div
            className={
              "modal-content" +
              (imageOnly ? " border-0 bg-transparent position-relative" : "")
            }
          >
            {imageOnly ? (
              <>
                <button
                  type="button"
                  className="btn-close position-absolute top-0 end-0 m-2 bg-white p-2"
                  style={{ zIndex: 5 }}
                  aria-label="Close"
                  onClick={onClose}
                />
                {children}
              </>
            ) : (
              <>
                <div className="modal-header">
                  <h5 className={"modal-title " + titleClass}>{title}</h5>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={onClose}
                    className="btn-close"
                  />
                </div>
                <div className="modal-body">{children}</div>
                {footer && (
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={onClose}
                    >
                      Close
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export function Gallery({ items = [], certificates = false }) {
  const [index, setIndex] = useState(null);
  const row = (item) =>
    certificates
      ? {
          src: item.certificate_image,
          alt: item.certificate_image_alt || item.certificate_name,
          title: item.certificate_name,
        }
      : {
          src: item.image_path,
          alt: item.image_alt || item.image_title,
          title: item.image_title,
        };
  return (
    <>
      <div className="row gallery-grid">
        {items.map((item, i) => {
          const r = row(item);
          return (
            <div className="col-md-3 col-6" key={item.id || i}>
              <article className="pbmit-portfolio-style-1">
                <button
                  type="button"
                  className="gallery-trigger"
                  onClick={() => setIndex(i)}
                >
                  <Image
                    src={r.src}
                    alt={r.alt}
                    className="img-fluid"
                    loading="lazy"
                  />
                  {r.title && <span>{r.title}</span>}
                </button>
              </article>
            </div>
          );
        })}
      </div>
      {index !== null && (
        <Modal
          title={row(items[index]).title || "Image gallery"}
          wide
          onClose={() => setIndex(null)}
        >
          <Image
            src={row(items[index]).src}
            alt={row(items[index]).alt}
            className="lightbox-image"
          />
          {items.length > 1 && (
            <div className="gallery-controls">
              <Button
                onClick={() =>
                  setIndex((index + items.length - 1) % items.length)
                }
              >
                Previous
              </Button>
              <span>
                {index + 1} / {items.length}
              </span>
              <Button onClick={() => setIndex((index + 1) % items.length)}>
                Next
              </Button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
export function Expand({ children, height = 240 }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <div style={expanded ? {} : { maxHeight: height, overflow: "hidden" }}>
        {children}
      </div>
      <button
        type="button"
        className="btn-arrow"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Show Less" : "Show More"}
      </button>
    </>
  );
}
export function Carousel({
  items = [],
  render,
  interval = 0,
  id,
  arrows = true,
  dots = true,
}) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (items.length < 2 || interval <= 0) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % items.length),
      interval,
    );
    return () => clearInterval(id);
  }, [items.length, interval]);
  return (
    <div className="carousel slide" id={id}>
      <div className="carousel-inner">
        {items.map((item, i) => (
          <div
            key={item.id || i}
            className={"carousel-item" + (i === index ? " active" : "")}
          >
            {render(item, i)}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <>
          {arrows && (
            <>
              <button
                className="carousel-control-prev"
                aria-label="Previous slide"
                onClick={() =>
                  setIndex((index - 1 + items.length) % items.length)
                }
              >
                <span className="carousel-control-prev-icon" />
              </button>
              <button
                className="carousel-control-next"
                aria-label="Next slide"
                onClick={() => setIndex((index + 1) % items.length)}
              >
                <span className="carousel-control-next-icon" />
              </button>
            </>
          )}
          {dots && (
            <div className="carousel-indicators">
              {items.map((_, i) => (
                <button
                  key={i}
                  className={i === index ? "active" : ""}
                  aria-label={"Slide " + (i + 1)}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

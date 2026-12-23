import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Image } from "../components/Common";
import { ProductSearch } from "../components/Search";
import { publicLink } from "../utils/urls";

const pages = [
  ["Home", "/"],
  ["About", "/about-us.php"],
  ["Products", "/all-products.php"],
  ["DMF", "/dmf.php"],
  ["Career", "/career.php"],
  ["Contact Us", "/contact-us.php"],
  ["Events", "/exhibitionevents.php"],
  ["Blog", "/blog-home.php"],
];

export default function Header({ site = {}, children }) {
  const settings = site.settings || {};
  const location = useLocation();
  const [mobile, setMobile] = useState(false),
    [dropdown, setDropdown] = useState(false),
    [search, setSearch] = useState(false),
    [sticky, setSticky] = useState(false);
  useEffect(() => {
    setMobile(false);
    setSearch(false);
  }, [location.pathname, location.search]);
  useEffect(() => {
    const scroll = () => setSticky(window.scrollY >= 90);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  const active = (label, url) =>
    label === "Products"
      ? /\/(all-products|category|subcategory|product)/.test(location.pathname)
      : label === "Blog"
        ? /\/blog/.test(location.pathname)
        : label === "Home"
          ? ["/", "/index.php", "/index.html"].includes(location.pathname)
          : location.pathname === url ||
            location.pathname === url.replace(".php", "");
  const contacts = [
    {
      key: "location",
      label: "Our Location",
      icon: "pbmit-industrey-icon pbmit-industrey-icon-world",
      items: [{ id: "location", value: settings.header_location_value || "" }],
      type: "location",
    },
    {
      key: "email",
      label: "E-mail Address",
      icon: "pbmit-industrey-icon pbmit-industrey-icon-send",
      items: site.emails || [],
      type: "mailto",
    },
    {
      key: "hotline",
      label: "Hot Line",
      icon: "pbmit-industrey-icon pbmit-industrey-icon-telephone",
      items: site.hotlines || [],
      type: "tel",
    },
  ];
  return (
    <header
      className={"site-header header-style-1" + (mobile ? " active" : "")}
    >
      <div className="pbmit-header-overlay">
        <div className="pre-header">
          <div className="container">
            <div className="d-flex align-items-center">
              <div className="site-branding pbmit-logo-area">
                <div className="wrap">
                  <h1 className="site-title">
                    <Link to="/" rel="home">
                      <span className="site-title-text">
                        Anmol Chemicals Private Limited
                      </span>
                      <Image
                        className="pbmit-main-logo"
                        src="images/anmol-logo.png"
                        width="260"
                        height="60"
                        alt="anmol-logo"
                        title=" Demo1"
                      />
                    </Link>
                  </h1>
                </div>
              </div>
              <div className="pbmit-header-info ml-auto">
                <div className="pbmit-header-info-inner">
                  {contacts.map((contact, i) => (
                    <div
                      className={"pbmit-header-box pbmit-header-box-" + (i + 1)}
                      key={contact.key}
                    >
                      <span className="pbmit-header-box-icon">
                        <i
                          className={
                            settings["header_" + contact.key + "_icon"] ||
                            contact.icon
                          }
                        />
                      </span>
                      <span className="hdr-text">
                        <span className="pbmit-header-box-title">
                          {settings["header_" + contact.key + "_label"] ||
                            contact.label}
                        </span>
                        <span className="pbmit-header-box-content">
                          {contact.items.map((item, index) => (
                            <React.Fragment key={item.id || index}>
                              {index > 0 && <br />}
                              <a
                                className={
                                  "header-cont" +
                                  (contact.type === "location"
                                    ? " hdr-address"
                                    : "")
                                }
                                href={
                                  contact.type === "location"
                                    ? "https://www.google.com/maps/search/?api=1&query=" +
                                      encodeURIComponent(item.value)
                                    : contact.type +
                                      ":" +
                                      (contact.type === "tel"
                                        ? item.value.replace(/[^0-9+]/g, "")
                                        : item.value)
                                }
                                {...(contact.type === "location"
                                  ? {
                                      target: "_blank",
                                      rel: "noopener",
                                      title: item.value,
                                    }
                                  : {})}
                              >
                                {item.value}
                              </a>
                            </React.Fragment>
                          ))}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="site-header-menu-wrapper">
          <div
            className={"site-header-menu" + (sticky ? " sticky-header" : "")}
          >
            <div className="container">
              <div className="row">
                <div className="col-md-12">
                  <div className="d-flex align-items-center justify-content-between header-menu-area">
                    <div className="site-branding">
                      <span className="site-title">
                        <Link to="/">
                          <Image
                            className="pbmit-sticky-logo"
                            src="images/logo.png"
                            alt=" Demo1"
                            title=""
                          />
                        </Link>
                      </span>
                    </div>
                    <div className="site-navigations">
                      <nav
                        className="main-menu navbar-expand-xl navbar-light"
                        aria-label="Main navigation"
                      >
                        <div className="navbar-header">
                          <button
                            className="navbar-toggler"
                            type="button"
                            aria-label="Open menu"
                            aria-expanded={mobile}
                            onClick={() => setMobile(!mobile)}
                          >
                            <i className="pbmit-base-icon-menu-1" />
                          </button>
                        </div>
                        <div
                          className="pbmit-mobile-menu-bg"
                          onClick={() => setMobile(false)}
                        />
                        <div
                          className="collapse navbar-collapse clearfix show"
                          id="pbmit-menu"
                        >
                          <div className="pbmit-menu-wrap">
                            <span
                              className="closepanel"
                              role="button"
                              tabIndex={0}
                              aria-label="Close menu"
                              onClick={() => setMobile(false)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") setMobile(false);
                              }}
                            >
                              <i className="pbmit-base-icon-cancel" />
                            </span>
                            <ul className="navigation clearfix">
                              {pages.map(([label, url]) => (
                                <li
                                  key={url}
                                  className={
                                    (label === "Products" ? "dropdown " : "") +
                                    (active(label, url) ? "active" : "")
                                  }
                                >
                                  <Link to={url}>{label}</Link>
                                  {label === "Products" && (
                                    <>
                                      <span
                                        role="button"
                                        tabIndex={0}
                                        className="dropdown-btn righticon"
                                        aria-label="Toggle product categories"
                                        aria-expanded={dropdown}
                                        onClick={() => setDropdown(!dropdown)}
                                      >
                                        <i className={dropdown?"pbmit-base-icon-up-open-big":"pbmit-base-icon-down-open-big"} />
                                      </span>
                                      <ul className={dropdown ? "open" : ""}>
                                        {(site.categories || []).map(
                                          (category) => (
                                            <li key={category.id}>
                                              <Link
                                                to={
                                                  "/category/" +
                                                  encodeURIComponent(
                                                    category.slug,
                                                  )
                                                }
                                              >
                                                {category.category_name}
                                              </Link>
                                            </li>
                                          ),
                                        )}
                                      </ul>
                                    </>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </nav>
                    </div>
                    <div className="pbmit-right-side">
                      <div
                        className="round-btn pbmit-right-side"
                        id="show-search-box"
                      >
                        <i
                          className="fa fa-search flip-icon"
                          role="button"
                          tabIndex={0}
                          aria-label="Search products"
                          onClick={() => setSearch(true)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") setSearch(true);
                          }}
                        />
                      </div>
                      <div className="pbmit-header-button">
                        <Link to="/contact-us.php" className="pbmit-btn">
                          <span>Get a quote</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ul className="pbmit-social-links">
          {(site.social_links || []).map((social) => (
            <li
              key={social.id}
              className={
                "pbmit-social-li pbmit-social-" +
                social.icon.replace(/^fa fa-/, "").split("-")[0]
              }
            >
              <a
                href={publicLink(social.url)}
                target="_blank"
                rel="noopener"
                title={social.label || undefined}
              >
                <span>
                  <i className={social.icon} aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      {children}
      {search && (
        <div id="myOverlay" className="overlay" style={{ display: "block" }}>
          <span
            className="closebtn"
            role="button"
            tabIndex={0}
            onClick={() => setSearch(false)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === "Escape")
                setSearch(false);
            }}
            title="Close Overlay"
          >
            ×
          </span>
          <div className="overlay-content">
            <ProductSearch onNavigate={() => setSearch(false)} />
          </div>
        </div>
      )}
    </header>
  );
}

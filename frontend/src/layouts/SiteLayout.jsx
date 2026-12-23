import Footer from "./Footer";
export { default as Footer } from "./Footer";
import Header from "./Header";
export { default as Header } from "./Header";
import React, { useState, useEffect } from "react";
import { publicLink } from "../utils/urls";
export const nav = [
  ["Home", "/"],
  ["About", "/about-us.php"],
  ["Products", "/all-products.php"],
  ["DMF", "/dmf.php"],
  ["Career", "/career.php"],
  ["Contact Us", "/contact-us.php"],
  ["Events", "/exhibitionevents.php"],
  ["Blog", "/blog-home.php"],
];
function ContactLinks({ items = [], type }) {
  return items.map((item, i) => (
    <React.Fragment key={item.id || i}>
      {i > 0 && <br />}
      <a
        href={
          type +
          ":" +
          (type === "tel" ? item.value.replace(/[^0-9+]/g, "") : item.value)
        }
      >
        {item.value}
      </a>
    </React.Fragment>
  ));
}
export function ContactCards({ site = {} }) {
  const s = site.settings || {};
  return (
    <div className="row contact-cards">
      <div className="col-md-4">
        <i className="fa fa-map-marker" />
        <h2 className="pbmit-element-title">Our Location</h2>
        <a
          href={
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(s.header_location_value || "")
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          {s.header_location_value}
        </a>
      </div>
      <div className="col-md-4">
        <i className="fa fa-phone" />
        <h2 className="pbmit-element-title">PHONE NUMBER</h2>
        <ContactLinks items={site.hotlines} type="tel" />
      </div>
      <div className="col-md-4">
        <i className="fa fa-envelope" />
        <h2 className="pbmit-element-title">EMAIL ADDRESS</h2>
        <ContactLinks items={site.emails} type="mailto" />
      </div>
    </div>
  );
}
export function Social({ site = {} }) {
  return (
    <div className="social-media blog-social">
      {(site.social_links || []).map((s) => (
        <a
          key={s.id}
          href={publicLink(s.url)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label || "Social link"}
        >
          <i className={s.icon} />
        </a>
      ))}
    </div>
  );
}
export default function SiteLayout({ site, children, hero }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 300);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <div className="page-wrapper">
      <Header site={site}>{hero}</Header>
      {children}
      <Footer site={site} />
      <a
        href="#"
        className={"scroll-to-top" + (scrolled ? " show" : "")}
        aria-label="Back to top"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        <i className="pbmit-base-icon-up-open-big" />
      </a>
    </div>
  );
}

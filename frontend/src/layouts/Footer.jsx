import React from "react";
import { Link } from "react-router-dom";
import { Image } from "../components/Common";
import { publicLink } from "../utils/urls";

function Lines({ items = [], type }) {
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
export default function Footer({ site = {} }) {
  const s = site.settings || {},
    location = s.header_location_value || "";
  return (
    <>
      <div className="pbmit-footer-overlay">
        <div className="pbmit-footer-overlay-inner">
          <div className="container">
            <div className="row">
              <div className="pbmit-footer-overlay-left col-xl-3 col-md-12" />
              <div className="pbmit-footer-overlay-right col-xl-9 col-md-12">
                {[
                  {
                    key: "hotline",
                    label: "Hot Line",
                    icon: "time-call",
                    value: <Lines items={site.hotlines} type="tel" />,
                  },
                  {
                    key: "email",
                    label: "E-mail Address",
                    icon: "email",
                    value: <Lines items={site.emails} type="mailto" />,
                  },
                  {
                    key: "location",
                    label: "Our Location",
                    icon: "send",
                    value: (
                      <a
                        href={
                          "https://www.google.com/maps/search/?api=1&query=" +
                          encodeURIComponent(location)
                        }
                        target="_blank"
                        rel="noopener"
                        className="preserve-lines"
                      >
                        {location}
                      </a>
                    ),
                  },
                ].map((item) => (
                  <div className="pbmit-footer-contact-info" key={item.key}>
                    <div className="pbmit-footer-contact-info-inner d-flex align-items-center">
                      <i
                        className={
                          "pbmit-industrey-icon pbmit-base-icon-" + item.icon
                        }
                      />
                      <div className="pbmit-footer-contact-info-wrap">
                        <span className="pbmit-label pbmit-label-2">
                          {s["header_" + item.key + "_label"] || item.label}
                        </span>
                        {item.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <footer className="footer site-footer">
        <div className="pbmit-footer-widget-area">
          <div className="container">
            <div className="row">
              <div className="pbmit-footer-widget-col-1 col-md-6 col-lg-3">
                <aside className="widget widget-last">
                  <div className="textwidget">
                    <div className="form-fields">
                      <div className="pbmit-footer-newsletter">
                        <Image
                          src="images/fo-logo.jpeg"
                          className="img-fluid"
                          alt=""
                        />
                        <br />
                        <br />
                        <p
                          style={{
                            marginBottom: -27,
                            fontWeight: "bold",
                            fontSize: 32,
                          }}
                        >
                          EXCIPIENTS
                        </p>
                        <p
                          style={{
                            marginBottom: -27,
                            fontWeight: "bold",
                            fontSize: 32,
                          }}
                        >
                          PAR
                        </p>
                        <p
                          style={{
                            marginBottom: -27,
                            fontWeight: "bold",
                            fontSize: 32,
                          }}
                        >
                          EXCELLENCE
                        </p>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
              <div className="pbmit-footer-widget-col-2 col-md-6 col-lg-3">
                <div className="widget">
                  <h2 className="widget-title">
                    {s.footer_about_label || "ABOUT US"}
                  </h2>
                  <div className="textwidget">
                    <p>
                      {s.footer_about_value}
                    </p>
                      <Link className="btn-arrow" to="/contact-us.php">
                        <span> Get a quote</span>
                      </Link>
                  </div>
                </div>
              </div>
              <div className="pbmit-footer-widget-col-3 col-md-12 col-lg-3">
                <div className="widget">
                  <h2 className="widget-title">QUICK lINKS</h2>
                  <ul className="pbmit-rpw-list">
                    {[
                      ["About Us", "/about-us.php"],
                      ["Products", "/all-products.php"],
                      ["Vision/Value", "/mission_vision.php"],
                      ["Career", "/career.php"],
                      ["Contact Us", "/contact-us.php"],
                    ].map(([label, to]) => (
                      <li key={to}>
                        <Link to={to}>{label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="pbmit-footer-widget-col-4 col-md-6 col-lg-3">
                <div className="widget">
                  <h2 className="widget-title">
                    {s.footer_contact_label || "QUICK CONTACT"}
                  </h2>
                  <div className="textwidget">
                    {location && (
                      <p>
                        <a
                          href={
                            "https://www.google.com/maps/dir/?api=1&destination=" +
                            encodeURIComponent(location)
                          }
                          target="_blank"
                          rel="noopener"
                          title={location}
                          className="preserve-lines"
                        >
                          {location}
                        </a>
                      </p>
                    )}
                    {s.footer_contact_value && <p>{s.footer_contact_value}</p>}
                    {site.hotlines?.length > 0 && (
                      <h3 className="footer-phone">
                        {site.hotlines.map((item) => (
                          <a
                            key={item.id}
                            href={"tel:" + item.value.replace(/[^0-9+]/g, "")}
                          >
                            {item.value}
                          </a>
                        ))}
                      </h3>
                    )}
                    {site.visitors != null ? (
                      <>
                        <span>{s.footer_visitor_label || "Visitors Count"}</span>
                        <br />
                        <strong className="footer-visitors" style={{ fontSize: 28, letterSpacing: 1, overflowWrap: "anywhere" }}>
                          {Number(site.visitors).toLocaleString("en-IN")}
                        </strong>
                      </>
                    ) : s.footer_visitor_image ? (
                      <>
                        <span>{s.footer_visitor_label || "Visitors Count"}</span>
                        <br />
                        <Image src={s.footer_visitor_image} alt={s.footer_visitor_label || "Visitors Count"} />
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="pbmit-footer-bottom">
          <div className="container">
            <div className="pbmit-footer-text-inner">
              <div className="row d-flex align-items-center">
                <div className="pbmit-footer-copyright-box pbmit-footer-copyright-box-1 col-md-6 col-lg-5">
                  <div className="menu-quick-links-container">
                    Copyright © {new Date().getFullYear()}{" "}
                    <Link to="/">Anmol Chemicals Private Limited</Link>, All
                    Rights Reserved.
                  </div>
                </div>
                <div className="pbmit-footer-copyright-box pbmit-footer-copyright-box-2 col-md-6 col-lg-3">
                  <Image className="img-fluid" src="images/footer-logo.webp" alt="Anmol Chemicals" />
                </div>
                <div className="pbmit-footer-copyright-box pbmit-footer-copyright-text col-md-12 col-lg-4">
                  <ul>
                    {(site.social_links || []).map((social) => (
                      <li key={social.id}>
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
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

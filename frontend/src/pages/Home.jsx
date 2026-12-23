import Slider from "../components/Slider";
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Image, Carousel, Modal, Rich } from "../components/Common";
import { Form } from "../components/Forms";
import EventBannerSlider from "../components/EventBannerSlider";
import { publicLink, productUrl } from "../utils/urls";
function Popups({ data }) {
  const [stage, setStage] = useState(0);
  const h = data.content;
  useEffect(() => {
    if (h.popup_status === "active")
      setStage(h.popup_title ? 1 : data.event_popup?.id ? 2 : 0);
  }, [h.popup_status, h.popup_title, data.event_popup?.id]);
  useEffect(() => {
    if (stage !== 1) return;
    const t = setTimeout(() => {
      setStage(data.event_popup?.id ? 2 : 0);
      if (!data.event_popup?.id) document.getElementById("page-content")?.scrollIntoView({behavior:"smooth"});
    }, 10000);
    return () => clearTimeout(t);
  }, [stage, data.event_popup?.id]);
  const close = () => {
    const next = stage === 1 && data.event_popup?.id ? 2 : 0;
    setStage(next);
    if (!next) document.getElementById("page-content")?.scrollIntoView({behavior:"smooth"});
  };
  return stage === 1 ? (
    <Modal
      id="myModal"
      title={h.popup_title}
      titleClass="modl-title"
      footer
      onClose={close}
    >
      <Rich html={h.popup_description} className="bodytext popup-description" />
    </Modal>
  ) : stage === 2 ? (
    <Modal
      id="eventModal"
      imageOnly
      title={data.event_popup.image_title || "Events & Exhibitions"}
      wide
      onClose={close}
    >
      <Image
        src={data.event_popup.image_path}
        alt={data.event_popup.image_title}
        className="img-fluid"
      />
    </Modal>
  ) : null;
}
export function HomeHero({ data }) {
  const h = data.content;
  return (
    <div className="pbmit-slider-area">
      <Carousel
        id="carouselExampleCaptions"
        items={data.hero_images}
        render={(image, i) => (
          <>
            <Image
              src={image.image_path}
              alt={image.alt_text || h.hero_tagline}
              className="d-block w-100"
            />
            {i === 0 && (
              <div className="carousel-caption d-flex flex-column h-100 align-items-center justify-content-center">
                <h2 className="bg-opacity-50 py-2 px-4 slider-text">
                  {h.hero_tagline}
                </h2>
                <p className="bg-opacity-50 py-2 px-4 hero-p">
                  {h.hero_subtagline}
                </p>
                <Link
                  className="btn btn-outline-light px-4 py-2 rounded-0 slider-btn"
                  to="/contact-us.php#contact-form"
                >
                  Contact Us
                </Link>
              </div>
            )}
          </>
        )}
      />
    </div>
  );
}
export default function Home({ data, site }) {
  const h = data.content,
    [tab, setTab] = useState(0),
    [expanded, setExpanded] = useState(false),
    [certificate, setCertificate] = useState(null);
  const item = data.mission_items[tab];
  return (
    <>
      <main className="page-content" id="page-content">
        <section className="section-md" id="about">
          <div className="container">
            <div className="row g-0">
              <div className="col-md-6">
                <div className="about-single-one">
                  <div className="pbmit-heading-subheading">
                    <h2 className="pbmit-title">
                      {h.about_title}
                      <br />
                      <p className="home-abt-ttl">{h.about_company_name}</p>
                    </h2>
                  </div>
                  <div className="about-us-single-one">
                    <ul className="list-group list-group-borderless">
                      {data.about_descs.map((d) => (
                        <li
                          key={d.id}
                          className="list-group-item preserve-lines"
                        >
                          {d.description}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="about-us-img-one">
                  <Image
                    src={h.about_image || "images/about-us2.jpg"}
                    alt={h.about_image_alt}
                    className="img-fluid"
                  />
                  {h.about_link_url && (
                    <div className="button-wrapper">
                      <a
                        href={publicLink(h.about_link_url)}
                        className="button-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="button-content-wrapper">
                          <span className="button-icon">
                            {h.about_link_logo &&
                            !h.about_link_logo.startsWith("fa") ? (
                              <Image
                                src={h.about_link_logo}
                                alt={h.about_link_logo_alt}
                              />
                            ) : (
                              <i
                                className={
                                  h.about_link_logo || "fa fa-youtube-play"
                                }
                              />
                            )}
                          </span>
                          <span className="button-text">
                            {h.about_link_name}
                          </span>
                        </span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section>
          <div className="container">
            <div className="pbmit-element-miconheading-style-1">
              <Slider columns={1}>
                {[
                  { title: "Established in 1976", icon: "trophy" },
                  {
                    title: (
                      <>
                        47 years in <br />
                        the industry
                      </>
                    ),
                    icon: "medal",
                  },
                  { title: "International Awards for Access", icon: "winner" },
                ].map((item, i) => (
                  <article className="pbmit-miconheading-style-1" key={i}>
                    <div className="pbmit-ihbox pbmit-ihbox-style-1">
                      <div className="pbmit-ihbox-box d-flex align-items-center">
                        <div className="pbmit-ihbox-icon">
                          <div className="pbmit-ihbox-icon-wrapper">
                            <i
                              className={
                                "pbmit-industrey-icon pbmit-industrey-icon-" +
                                item.icon
                              }
                            />
                          </div>
                        </div>
                        <div className="pbmit-ihbox-contents">
                          <h2 className="pbmit-element-title">{item.title}</h2>
                        </div>
                        <div className="pbmit-ihbox-overlay">
                          <div className="pbmit-ihbox-icon">
                            <div className="pbmit-ihbox-icon-wrapper">
                              <i
                                className={
                                  "pbmit-industrey-icon pbmit-industrey-icon-" +
                                  item.icon
                                }
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </Slider>
            </div>
          </div>
        </section>
        <section className="service-bg-one">
          <div className="container">
            <div className="pbmit-heading-subheading text-light text-center">
              <h2 className="pbmit-title our-products-title">Our Products</h2>
            </div>
            <Slider columns={3} autoplay>
              {data.categories.map((c) => (
                <article className="pbmit-service-style-1" key={c.id}>
                  <div className="pbminfotech-post-item">
                    <div className="pbmit-service-img-wrapper">
                      <div className="pbmit-featured-wrapper">
                        <Image
                          src={c.image}
                          className="img-fluid"
                          alt={c.image_alt || c.category_name}
                        />
                      </div>
                    </div>
                    <div className="pbminfotech-box-content">
                      <div className="pbminfotech-box-content-inner">
                        <div className="d-flex justify-content-between align-items-center">
                          <h3 className="pbmit-service-title">
                            <Link
                              to={"/category/" + encodeURIComponent(c.slug)}
                            >
                              {c.category_name}
                            </Link>
                          </h3>
                          <div className="pbmit-service-icon-wrapper">
                            <i
                              className={
                                /pharma/i.test(c.slug)
                                  ? "fa fa-medkit pbmit-industrey-icon"
                                  : /vitamin/i.test(c.slug)
                                    ? "fa fa-heartbeat pbmit-industrey-icon"
                                    : /nutra/i.test(c.slug)
                                      ? "fa fa-pagelines"
                                      : /mineral/i.test(c.slug)
                                        ? "fa fa-tint"
                                        : "fa fa-flask"
                              }
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                        <div className="pbmit-service-content">
                          <p>{c.description}</p>
                        </div>
                        <div className="pbmit-service-btn">
                          <Link
                            className="btn-arrow"
                            to={"/category/" + encodeURIComponent(c.slug)}
                          >
                            <span>View More</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </Slider>
          </div>
          <div className="text-center">
            <Link
              to="/all-products.php"
              className="pbmit-btn pbmit-btn-shape-round pbmit-btn-outline"
            >
              <span>View All Products</span>
            </Link>
          </div>
        </section>{" "}
        <section className="tab-bg-one">
          <div className="container">
            <div className="row">
              <div className="col-xl-7 col-md-12">
                <div className="tab-single-one">
                  <div className="pbmit-heading-subheading text-light">
                    <h2 className="pbmit-title">{h.mission_main_title}</h2>
                  </div>
                  <div className="pbmit-tab-style-1">
                    <ul className="nav nav-tabs" role="tablist">
                      {data.mission_items.map((m, i) => (
                        <li key={m.id} className="nav-item">
                          <button
                            type="button"
                            className={
                              "nav-link" + (tab === i ? " active" : "")
                            }
                            role="tab"
                            aria-selected={tab === i}
                            onClick={() => setTab(i)}
                          >
                            {m.title.toUpperCase()}
                          </button>
                        </li>
                      ))}
                    </ul>
                    {item && (
                      <div className="tab-content">
                        <div className="tab-pane show active" role="tabpanel">
                          <div className="pbmit-column-inner">
                            <div className="row g-0 align-items-center">
                              <div className="col-md-5">
                                <div className="tab-img-wrapper">
                                <Image
                                  src={item.image_path}
                                  alt={item.image_alt}
                                  className="img-fluid"
                                />
                                </div>
                              </div>
                              <div className="col-md-6">
                                <div className="pbmit-tab-content-wrapper preserve-lines">
                                  {item.description}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="col-xl-5 col-md-12">
                <div className="tab-img">
                  <Image
                    src={h.mission_big_image}
                    alt={h.mission_big_image_alt}
                    className="img-fluid msn-rit"
                  />
                  <div className="pbmit-ihbox pbmit-ihbox-style-4">
                    <div className="pbmit-ihbox-box">
                      <div className="pbmit-ihbox-headingicon d-flex align-items-center">
                        <div className="pbmit-ihbox-icon">
                          <div className="pbmit-ihbox-icon-wrapper pbmit-ihbox-icon-type-image">
                    <Image
                      src={h.mission_small_image}
                      alt={h.mission_small_image_alt}
                    />
                          </div>
                        </div>
                        <div className="pbmit-ihbox-contents">
                    <h2 className="pbmit-element-title preserve-lines">
                      {h.mission_small_image_caption === "We're thriving and building better products" ? <>We're thriving and<br />building better products</> : h.mission_small_image_caption}
                    </h2>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="section-lg">
          <div className="container">
            <div className="pbmit-heading-subheading text-center">
              <h2 className="pbmit-title">{h.facility_title}</h2>
              <p className="preserve-lines">{h.facility_description}</p>
            </div>
            <Slider columns={4} autoplay dots={false}>
              {data.certificates.map((cert) => (
                <article
                  className="pbmit-portfolio-style-1 manufacture"
                  key={cert.id}
                >
                  <div className="pbminfotech-post-content">
                    <div className="pbmit-portfolio-img-wrapper">
                      <div className="pbmit-featured-wrapper">
                        <div className="cert-frame">
                          <Image
                            src={cert.certificate_image}
                            alt={
                              cert.certificate_image_alt ||
                              cert.certificate_name
                            }
                          />
                        </div>
                      </div>
                    </div>
                    <div className="pbminfotech-box-content">
                      <div className="pbminfotech-titlebox">
                        <h6 className="pbmit-port-cat">
                          <a
                            href={publicLink(cert.certificate_image)}
                            onClick={(event) => {
                              event.preventDefault();
                              setCertificate(cert);
                            }}
                            rel="tag"
                          >
                            {cert.certificate_name}
                          </a>
                        </h6>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </Slider>
          </div>
        </section>
        <section className="appoinment-bg-one">
          <div className="container g-0">
            <div className="row g-0">
              <div className="col-md-12 col-lg-6">
                <div className="appoinment-form">
                  <div className="pbmit-heading-subheading text-white">
                    <h4 className="pbmit-subtitle">CONATCT US</h4>
                    <h2 className="pbmit-title req">Request a call back</h2>
                  </div>
                  <div className="pbmit-heading-desc" />
                  <br />
                  <Form
                    appearance="home"
                    types={data.types}
                    siteKey={site.recaptcha_site_key}
                  />
                </div>
              </div>
              <div className="col-md-12 col-lg-6">
                <div className="appoinment-single">
                  <div className="appoinment-content">
                    <div className="pbmit-heading-subheading text-light">
                      <h2 className="pbmit-title">
                        {data.event_banners[0]?.home_title}
                      </h2>
                      <div id="wrapper">
                        <EventBannerSlider banners={data.event_banners} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className="section-title mb-6 pb-1 w-75 text-center mx-auto">
          <h2 className="m-0">Our Trending Products :</h2>
        </div>
        <div className="container">
          <div className={"keywordlist" + (expanded ? " is-expanded" : "")}>
            <ul className="list">
              {data.products.map((product, index) => (
                <li key={product.id} style={{ display: expanded || index < 20 ? "list-item" : "none" }}>
                  {product.category_slug ? (
                    <Link to={productUrl(product)}>{product.product_name}</Link>
                  ) : (
                    product.product_name
                  )}
                </li>
              ))}
            </ul>
            <button
              type="button"
              id={expanded ? "showLess" : "showMore"}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Show Less" : "Show More"}
            </button>
          </div>
        </div>{" "}
      </main>
      {certificate && (
        <Modal
          title={certificate.certificate_name}
          wide
          onClose={() => setCertificate(null)}
        >
          <Image
            src={certificate.certificate_image}
            alt={
              certificate.certificate_image_alt || certificate.certificate_name
            }
            className="lightbox-image"
          />
        </Modal>
      )}
      <Popups data={data} />
    </>
  );
}

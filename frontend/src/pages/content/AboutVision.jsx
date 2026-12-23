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
export function VisionItems({ data, cards = false }) {
  if (cards)
    return (
      <section className="vision-section" id="vision">
        <div className="container">
          <h2 className="vision-main-title">
            {data.content.main_title || "Our Vision & Values"}
          </h2>
          <Slider columns={3} autoplay className="vision-swiper">
            {data.items.map((item, i) => (
              <div
                className={
                  "vision-card " + (i % 2 ? "vision-gray" : "vision-blue")
                }
                key={item.id}
              >
                {item.icon_path && (
                  <div className="vision-card-icon">
                    <Image src={item.icon_path} alt={item.icon_alt} />
                  </div>
                )}
                <h4>{item.label}</h4>
                <Rich html={item.value} vision />
              </div>
            ))}
          </Slider>
        </div>
      </section>
    );
  return (
    <section className="vision-content">
      {data.items.map((item, i) => (
        <div key={item.id} className={i % 2 ? "mission-box2" : "mission-box"}>
          <div className="container">
            <div className={"row " + (i % 2 ? "flex-row-reverse" : "")}>
              <div className="col-lg-9">
                <h4>{item.label}</h4>
                <Rich html={item.value} vision />
              </div>
              <div className="col-lg-3">
                <div className="icon-righ">
                  {item.icon_path && (
                    <Image src={item.icon_path} alt={item.label} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
export function About({ data }) {
  const a = data.content;
  return (
    <>
      <TitleBar title={a.main_title || "ABOUT US"} image={a.header_image} />
      <main className="page-content">
        <section className="section-md-about-us">
          <div className="container">
            <div className="row">
              <div className="col-xl-6 col-md-12">
                <div className="about-us-img-one abut-us-inner">
                  <Image
                    src={a.about_image || "images/about-us2.jpg"}
                    alt={a.about_image_alt || a.main_title}
                    className="img-fluid w-100"
                  />
                  {a.about_link_url && (
                    <div className="button-wrapper">
                      <a
                        href={publicLink(a.about_link_url)}
                        className="button-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="button-content-wrapper">
                          <span className="button-icon">
                            <i className="fa fa-youtube-play" />
                          </span>
                        </span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
              <div className="col-xl-6 col-md-12">
                <div className="pbmit-element-miconheading-style-13">
                  <div className="pbmit-heading-subheading">
                    <h2 className="pbmit-title">
                      WELCOME TO <br />
                      <span className="about-company">
                        {a.about_company_name ||
                          "ANMOL CHEMICALS PRIVATE LIMITED"}
                      </span>
                    </h2>
                  </div>
                  <div className="row">
                    {data.info_items.map((item) => (
                      <article
                        key={item.id}
                        className="pbmit-miconheading-style-13 col-md-12"
                      >
                        <div className="pbmit-ihbox pbmit-ihbox-style-13">
                          <div className="pbmit-ihbox-box d-flex align-items-start">
                            <div className="pbmit-ihbox-icon">
                              <div className="pbmit-ihbox-icon-wrapper">
                                {item.icon ? (
                                  <Image
                                    src={item.icon}
                                    alt={item.icon_alt}
                                    width="64"
                                    height="64"
                                  />
                                ) : (
                                  <i className="pbmit-industrey-icon pbmit-industrey-icon-professional" />
                                )}
                              </div>
                            </div>
                            <div className="pbmit-ihbox-contents">
                              <h2 className="pbmit-element-title">
                                {item.label}
                              </h2>
                              <div className="pbmit-heading-desc preserve-lines">
                                {item.value}
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        {data.vision.items.length > 0 && (
          <VisionItems data={data.vision} cards />
        )}
      </main>
    </>
  );
}
export function Vision({ data }) {
  return (
    <>
      <TitleBar
        title={data.content.main_title || "Mission & Vision"}
        image={data.content.header_image}
      />
      <main className="page-content">
        <div className="container section-md">
          {data.content.vision_title && <h3>{data.content.vision_title}</h3>}
          <Rich html={data.content.description} vision />
        </div>
        <VisionItems data={data} />
      </main>
    </>
  );
}



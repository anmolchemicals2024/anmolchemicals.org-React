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
export function Contact({ data, site }) {
  const c = data.content;
  return (
    <>
      <TitleBar title={c.main_title || "Contact Us"} image={c.header_image} />
      <main className="page-content">
        <section className="section-xt">
          <div className="container">
            <div className="row g-0">
              <div className="col-md-5">
                <div className="pbmit-heading-subheading">
                  <h2 className="pbmit-title">{c.subtitle}</h2>
                </div>
              </div>
              <div className="col-md-7">
                <div className="contact-heading-desc">
                  <Rich html={c.sub_description} />
                </div>
              </div>
            </div>
          </div>
          <div className="contact-form" id="contact-form">
            <div className="container g-0">
              <div className="row g-0 align-items-center">
                <div className="col-md-5">
                  <ContactDetails site={site} />
                </div>
                <div className="col-md-7">
                  <Form types={data.types} siteKey={site.recaptcha_site_key} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
function ContactDetails({ site }) {
  const s = site.settings || {};
  const values = [
    ["Our Location", s.header_location_value, "location"],
    [
      "PHONE NUMBER",
      (site.hotlines || []).map((i) => (
        <React.Fragment key={i.id}>
          <a href={"tel:" + i.value.replace(/[^0-9+]/g, "")}>{i.value}</a>
          <br />
        </React.Fragment>
      )),
      "telephone",
    ],
    [
      "EMAIL ADDRESS",
      (site.emails || []).map((i) => (
        <React.Fragment key={i.id}>
          <a href={"mailto:" + i.value}>{i.value}</a>
          <br />
        </React.Fragment>
      )),
      "email",
    ],
  ];
  return (
    <div className="contact-ihbox">
      {values.map(([label, value, icon]) => (
        <div className="pbmit-ihbox pbmit-ihbox-style-9" key={label}>
          <div className="pbmit-ihbox-box d-flex align-items-center">
            <div className="pbmit-ihbox-icon">
              <div className="pbmit-ihbox-icon-wrapper">
                <i
                  className={
                    "pbmit-industrey-icon pbmit-industrey-icon-" + icon
                  }
                />
              </div>
            </div>
            <div className="pbmit-ihbox-contents">
              <h2 className="pbmit-element-title">{label}</h2>
              <div className="pbmit-heading-desc preserve-lines">{value}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
export function Career({ data, site }) {
  const c = data.content,
    [selected, setSelected] = useState(""),
    [description, setDescription] = useState(null);
  function apply(job) {
    setSelected(String(job.id));
    requestAnimationFrame(() =>
      document
        .getElementById("apply-form")
        ?.scrollIntoView({ behavior: "smooth" }),
    );
  }
  return (
    <>
      <TitleBar title={c.main_title || "Career"} image={c.header_image} />
      <main className="page-content">
        <section className="section-xt">
          <div className="container">
            <div className="row g-0">
              <div className="col-md-5">
                <div className="pbmit-heading-subheading">
                  <h2 className="pbmit-title">{c.overview_label}</h2>
                </div>
              </div>
              <div className="col-md-7">
                <div className="contact-heading-desc">
                  <Rich html={c.overview_description} />
                  {c.email && (
                    <strong>
                      Send your resume on{" "}
                      <a href={"mailto:" + c.email}>{c.email}</a>
                    </strong>
                  )}
                </div>
              </div>
            </div>
          </div>
          <section className="career_main_section">
            <div className="container">
              <div className="career_page_main_section">
                <span>{c.career_title}</span>
              </div>
              <div className="row">
                {!data.jobs.length && (
                  <p>There are no open positions at the moment.</p>
                )}
                {data.jobs.map((job) => (
                  <div className="col-lg-6 col-md-6 col-sm-12" key={job.id}>
                    <div className="career_card">
                      <h2>{job.job_title}</h2>
                      <ul className="career-list">
                        {(job.fields || []).map((f, i) => (
                          <li key={i}>
                            ● {f.label}: {f.value}
                          </li>
                        ))}
                      </ul>
                      <div className="career-actions">
                        <button
                          type="button"
                          className="apply_btn"
                          onClick={() => apply(job)}
                        >
                          Apply Now
                        </button>
                        {job.full_description && (
                          <button
                            type="button"
                            className="apply_btn"
                            onClick={() => setDescription(job)}
                          >
                            View Full Job Description
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
          {data.jobs.length > 0 && (
            <div className="container" id="apply-form">
              <div className="row g-0">
                <div className="col-md-5">
                  <ContactDetails site={site} />
                </div>
                <div className="col-md-7">
                  <Form
                    key={selected}
                    kind="career"
                    selectedJob={selected}
                    jobs={data.jobs}
                    siteKey={site.recaptcha_site_key}
                  />
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
      {description && (
        <Modal
          title={description.job_title}
          wide
          onClose={() => setDescription(null)}
        >
          <Rich
            html={description.full_description}
            className="job-description"
          />
        </Modal>
      )}
    </>
  );
}



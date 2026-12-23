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
export function Events({ data }) {
  const event = data.events[0] || {},
    [selected, setSelected] = useState(null);
  return (
    <>
      <TitleBar
        title={(event.breadcrumb_title || "Events Gallery").toUpperCase()}
        image={event.header_image}
      />
      <main className="page-content">
        {event.banner_images?.length > 0 && (
          <>
            <h4 className="text-center m-5">{event.banner_title}</h4>
            <Carousel
              id="carouselExampleIndicators"
              items={event.banner_images}
              interval={5000}
              render={(image) => (
                <a
                  href={asset(image.image_path)}
                  title={image.image_title}
                  className="event-banner-link"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelected(image);
                  }}
                >
                  <Image
                    src={image.image_path}
                    alt={image.image_alt || image.image_title}
                    className="d-block w-100"
                  />
                </a>
              )}
            />
          </>
        )}
        {event.gallery_images?.length > 0 && (
          <div className="container">
            <h4 className="text-center m-5">{event.gallery_title}</h4>
            <hr />
            <div className="container" />
            <div className="row event-gallery">
              {event.gallery_images.map((image) => (
                <a
                  href={asset(image.image_path)}
                  title={image.image_title}
                  className="col-md-4 event-gallery-link"
                  key={image.id}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelected(image);
                  }}
                >
                  <Image
                    src={image.image_path}
                    alt={image.image_alt || image.image_title}
                    className="img-fluid rounded"
                  />
                </a>
              ))}
            </div>
          </div>
        )}
      </main>
      {selected && (
        <Modal
          title={selected.image_title}
          wide
          onClose={() => setSelected(null)}
        >
          <Image
            src={selected.image_path}
            alt={selected.image_alt || selected.image_title}
            className="lightbox-image"
          />
        </Modal>
      )}
    </>
  );
}
export function Dmf({ data }) {
  return (
    <>
      <TitleBar title="Drug Master File" variant="about" />
      <main className="page-content">
        <section className="dmf-section-wrap">
          <div className="container">
            {!data.sections.length && (
              <div className="dmf-empty">
                Drug Master File information will be available soon.
              </div>
            )}
            {data.sections.map((section) => (
              <div className="dmf-block" id={section.slug} key={section.id}>
                <div className="dmf-title">
                  <h2>{section.title}</h2>
                </div>
                {section.description && (
                  <p className="dmf-desc preserve-lines">
                    {section.description}
                  </p>
                )}
                <div className="dmf-table-scroll">
                  <table className="dmf-table">
                    <thead>
                      <tr>
                        {section.headings.map((heading, i) => (
                          <th scope="col" key={i}>
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.rows.map((row, i) => (
                        <tr key={i}>
                          {row.map((cell, j) => (
                            <td className="preserve-lines" key={j}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}



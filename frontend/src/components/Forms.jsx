import React, { useState, useEffect, useRef } from "react";
import { api } from "../services/api";
import { Button } from "./Common";
import { ProductSearch } from "./Search";
let captchaPromise;
function loadCaptcha() {
  if (window.grecaptcha?.render) return Promise.resolve(window.grecaptcha);
  if (!captchaPromise)
    captchaPromise = new Promise((resolve, reject) => {
      window.anmolCaptchaReady = () => resolve(window.grecaptcha);
      const script = document.createElement("script");
      script.src =
        "https://www.google.com/recaptcha/api.js?onload=anmolCaptchaReady&render=explicit";
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        captchaPromise = null;
        reject(
          new Error(
            "Could not load the security check. Please check your connection.",
          ),
        );
      };
      document.head.appendChild(script);
    });
  return captchaPromise;
}
export function Form({
  kind = "contact",
  appearance,
  types = [],
  jobs = [],
  selectedJob,
  selectedProduct,
  siteKey = "",
}) {
  const ref = useRef(),
    captchaRef = useRef(),
    captchaId = useRef(null),
    pending = useRef(false);
  const [token, setToken] = useState(""),
    [captchaError, setCaptchaError] = useState(""),
    [errors, setErrors] = useState({}),
    [status, setStatus] = useState(null),
    [busy, setBusy] = useState(false),
    [product, setProduct] = useState(selectedProduct || null);
  useEffect(() => {
    let active = true;
    if (siteKey)
      loadCaptcha()
        .then((g) => {
          if (active && captchaRef.current && captchaId.current === null)
            captchaId.current = g.render(captchaRef.current, {
              sitekey: siteKey,
              callback: setToken,
              "expired-callback": () => setToken(""),
              "error-callback": () => setToken(""),
            });
        })
        .catch((e) => active && setCaptchaError(e.message));
    return () => {
      active = false;
    };
  }, [siteKey]);
  const submit = async (e) => {
    e.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setErrors({});
    setStatus(null);
    try {
      const body = new FormData(ref.current);
      body.set("g-recaptcha-response", token);
      if (kind === "product") body.set("product_id", product?.id || "");
      const multipart = kind === "career";
      const result = await api(
        {
          contact: "contact",
          career: "career-applications",
          product: "product-enquiries",
        }[kind],
        {
          method: "POST",
          headers: {
            "X-Anmol-Form": "1",
            ...(multipart ? {} : { "Content-Type": "application/json" }),
          },
          body: multipart ? body : JSON.stringify(Object.fromEntries(body)),
        },
      );
      setStatus({ success: true, message: result.message });
      ref.current.reset();
      if (kind === "product" && !selectedProduct) setProduct(null);
    } catch (error) {
      setErrors(error.errors || {});
      setStatus({ success: false, message: error.message });
    } finally {
      setBusy(false);
      pending.current = false;
      setToken("");
      if (captchaId.current !== null)
        window.grecaptcha?.reset(captchaId.current);
    }
  };
  const field = (
    name,
    label,
    { type = "text", required = true, maxLength = 150 } = {},
  ) => (
    <div className="col-sm-6 form-group" key={name}>
      <label htmlFor={kind + "-" + name}>
        {label}
        {required ? " *" : ""}
      </label>
      <input
        className="form-control"
        name={name}
        id={kind + "-" + name}
        type={type}
        placeholder={label}
        required={required}
        maxLength={maxLength}
        aria-invalid={!!errors[name]}
        aria-describedby={
          errors[name] ? kind + "-" + name + "-error" : undefined
        }
      />
      {errors[name] && (
        <small id={kind + "-" + name + "-error"} className="field-error">
          {errors[name]}
        </small>
      )}
    </div>
  );
  return (
    <form
      ref={ref}
      onSubmit={submit}
      className={
        "anmol-form " +
        (appearance === "home"
          ? "form-style-1 home-enquiry-form"
          : kind === "career"
            ? "contact-form-single form-style-2 career-form"
            : kind === "contact"
              ? "contact-form-single form-style-2 contact-enquiry-form"
              : "pe-form")
      }
      encType={kind === "career" ? "multipart/form-data" : undefined}
    >
      <fieldset disabled={busy}>
        <div className="row">
          {field("name", "Your name")}
          {field("email", "Email address", { type: "email" })}
          {field("phone", "Your Number", { type: "tel", maxLength: 30 })}
          {kind !== "career" &&
            field("company_name", "Company Name", { maxLength: 255 })}
          {kind === "contact" && types.length > 0 && (
            <div className="col-sm-12">
              <label htmlFor="enquiry-type">Enquiry type</label>
              <select
                className="form-select"
                name="enquiry_type"
                id="enquiry-type"
                aria-label="Enquiry type"
              >
                <option value="">Select Industry Services</option>
                {types.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
              <div className="field-error">{errors.enquiry_type}</div>
            </div>
          )}
          {kind === "career" && (
            <div className="col-sm-6">
              <label htmlFor="job-id">Position applying for</label>
              <select
                name="job_id"
                id="job-id"
                className="form-select"
                aria-label="Position applying for"
                required
                defaultValue={selectedJob || ""}
              >
                <option value="" disabled>
                  Position Applying For
                </option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.job_title}
                  </option>
                ))}
              </select>
              <div className="field-error">{errors.job_id}</div>
            </div>
          )}
          {kind === "product" && (
            <div className="col-12">
              <ProductSearch
                enquiry
                initialSelection={product}
                onSelect={setProduct}
                onClear={() => setProduct(null)}
              />
              <div className="pe-hint">
                Type at least 2 letters of the product name or CAS number.
              </div>
              <div className="field-error">{errors.product_id}</div>
            </div>
          )}
          <div className="col-sm-12">
            <label htmlFor={kind + "-message"}>Message</label>
            <textarea
              name="message"
              className="form-control"
              id={kind + "-message"}
              rows={kind === "product" ? 4 : kind === "career" ? 5 : undefined}
              placeholder={
                kind === "product"
                  ? "Write Your Requirement"
                  : kind === "career"
                    ? "Message"
                    : "Write here message"
              }
              aria-label="Message"
              maxLength={2000}
              required={kind === "career"}
            />
            <div className="field-error">{errors.message}</div>
          </div>
          {kind === "career" && (
            <div className="col-sm-12">
              <label htmlFor="career-resume" className="resume-label">
                Upload your resume (PDF or document):
              </label>{" "}
              <span className="text-danger">*</span>
              <input
                type="file"
                id="career-resume"
                name="resume"
                className="form-control"
                accept=".pdf,.doc,.docx"
                required
              />
              <div className="form-hint">PDF, DOC or DOCX, up to 5 MB.</div>
              <div className="field-error">{errors.resume}</div>
            </div>
          )}
          <div className="honeypot" aria-hidden="true">
            <label>
              Leave this field empty
              <input
                name={
                  { contact: "hp_c3x9", career: "hp_7k2q", product: "hp_k7m2" }[
                    kind
                  ]
                }
                tabIndex={-1}
                autoComplete="off"
              />
            </label>
          </div>
          <div className="col-sm-12">
            {siteKey ? (
              <div
                ref={captchaRef}
                id={
                  appearance === "home"
                    ? "home-recaptcha"
                    : kind === "career"
                      ? "career-recaptcha"
                      : kind === "product"
                        ? "pe-recaptcha"
                        : "contact-recaptcha"
                }
              />
            ) : (
              <p className="field-error">
                The security check is not set up yet. Please try again later.
              </p>
            )}
            <div className="field-error">{errors.captcha || captchaError}</div>
          </div>
          <div
            className={
              appearance === "home" ? "col-sm-12" : "col-md-6 col-lg-6"
            }
          >
            <button
              type="submit"
              className={
                appearance === "home"
                  ? "pbmit-btn pbmit-btn-shape-round pbmit-btn-blackish"
                  : "pbmit-btn pbmit-btn-shape-round w-100"
              }
              disabled={busy || !siteKey}
            >
              <span>
                {busy
                  ? "Submitting…"
                  : appearance === "home"
                    ? "Request an Estimate"
                    : kind === "product"
                      ? "Send Enquiry"
                      : "SEND MESSAGE"}
              </span>
            </button>
          </div>
          <div className="col-12" aria-live="polite">
            {status && (
              <div
                className={
                  "alert " + (status.success ? "alert-success" : "alert-danger")
                }
                role={status.success ? "status" : "alert"}
              >
                {status.message}
              </div>
            )}
          </div>
        </div>
      </fieldset>
    </form>
  );
}

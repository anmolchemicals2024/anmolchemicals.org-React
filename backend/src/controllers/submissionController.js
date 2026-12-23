import { pool, rows } from "../config/database.js";
import { one, contactData } from "../models/contentModel.js";
import { validateFields } from "../validators/forms.js";
import { HttpError } from "../utils/errors.js";
import { verifyCaptcha } from "../middleware/security.js";
import { validateResume, storeResume } from "../services/uploads.js";
import { notify, recipients } from "../services/mail.js";
import { recordVisit as saveVisit } from "../services/visitors.js";
const submitForm = (kind) => async (req, res) => {
  const successMessage =
    kind === "career"
      ? "Thank you! Your application has been submitted successfully."
      : "Thank you. Your enquiry has been sent. Our team will get back to you soon.";
  const ok = () => res.json({ success: true, message: successMessage });
  const honeypot = {
    contact: "hp_c3x9",
    career: "hp_7k2q",
    product: "hp_k7m2",
  };
  if (req.body[honeypot[kind]] || req.body.hp_7k2q) return ok();
  const data = validateFields(req.body, kind);
  await verifyCaptcha(req.body["g-recaptcha-response"], req.ip);
  let product, job, meta;
  if (kind === "career") {
    job = await one("getActiveCareerJobById", { id: Number(data.job_id) });
    if (!job.id)
      throw new HttpError(422, "Please choose an open position.", {
        job_id: "This position is no longer open.",
      });
    meta = await validateResume(req.file);
  }
  if (kind === "product") {
    product = await one("getActiveProductForEnquiry", {
      id: Number(data.product_id),
    });
    if (!product.id)
      throw new HttpError(422, "Please choose an available product.", {
        product_id: "This product is no longer available.",
      });
  }
  let contact;
  if (kind === "contact") {
    contact = await contactData(true);
    if (!contact.types.length) data.enquiry_type = "";
    else if (data.enquiry_type && !contact.types.includes(data.enquiry_type))
      throw new HttpError(422, "Please choose a listed enquiry type.", {
        enquiry_type: "Please choose one of the listed options.",
      });
  }
  const tables = {
      contact: "contact_enquiries",
      career: "career_applications",
      product: "product_enquiries",
    },
    table = tables[kind],
    limit = { contact: 10, career: 15, product: 15 }[kind];
  const connection = await pool.getConnection();
  let saved,
    stored,
    locked = false;
  try {
    // Serialize saves from the same IP across Node workers without changing the schema.
    const lockName = "anmol:" + kind + ":" + String(req.ip).slice(0, 40);
    const lock = await rows(
      "SELECT GET_LOCK(?,5) AS acquired",
      [lockName],
      connection,
    );
    if (!lock[0]?.acquired)
      throw new HttpError(429, "Please try again shortly.");
    locked = lockName;
    const count = await rows(
      `SELECT COUNT(*) AS n FROM ${table} WHERE ip_address=? AND created_at >= DATE_SUB(NOW(),INTERVAL 1 HOUR)`,
      [req.ip],
      connection,
    );
    if (Number(count[0].n) >= limit)
      throw new HttpError(
        429,
        "Too many submissions from your connection. Please try again later.",
      );
    if (kind === "contact") {
      const duplicate = await rows(
        "SELECT COUNT(*) AS n FROM contact_enquiries WHERE email=? AND company_name=? AND IFNULL(message,'')=? AND created_at >= DATE_SUB(NOW(),INTERVAL 10 MINUTE)",
        [data.email, data.company_name, data.message],
        connection,
      );
      if (Number(duplicate[0].n)) return ok();
      saved = await rows(
        "INSERT INTO contact_enquiries (name,email,phone,company_name,enquiry_type,message,enquiry_status,ip_address) VALUES (?,?,?,?,?,?,'new',?)",
        [
          data.name,
          data.email,
          data.phone,
          data.company_name,
          data.enquiry_type || null,
          data.message || null,
          req.ip,
        ],
        connection,
      );
    } else if (kind === "career") {
      const duplicate = await rows(
        "SELECT COUNT(*) AS n FROM career_applications WHERE job_id=? AND email=? AND is_deleted=0 AND created_at >= DATE_SUB(NOW(),INTERVAL 30 DAY)",
        [job.id, data.email],
        connection,
      );
      if (Number(duplicate[0].n))
        throw new HttpError(
          422,
          "You have already applied for this position.",
          { job_id: "You have already applied for this position." },
        );
      stored = await storeResume(req.file, meta);
      try {
        saved = await rows(
          "INSERT INTO career_applications (job_id,position_title,name,email,phone,message,resume_path,resume_original_name,application_status,ip_address) VALUES (?,?,?,?,?,?,?,?,'new',?)",
          [
            job.id,
            job.job_title,
            data.name,
            data.email,
            data.phone,
            data.message,
            stored.name,
            meta.original,
            req.ip,
          ],
          connection,
        );
      } catch (e) {
        await stored.remove();
        throw e;
      }
    } else {
      const productName = (
        product.product_name +
        " " +
        (product.grade || "")
      ).trim();
      saved = await rows(
        "INSERT INTO product_enquiries (product_id,product_name,name,email,phone,company_name,message,ip_address,user_agent) VALUES (?,?,?,?,?,?,?,?,?)",
        [
          product.id,
          productName,
          data.name,
          data.email,
          data.phone,
          data.company_name,
          data.message || null,
          req.ip,
          String(req.get("user-agent") || "").slice(0, 255) || null,
        ],
        connection,
      );
    }
  } finally {
    if (locked)
      await rows("SELECT RELEASE_LOCK(?)", [locked], connection).catch(
        () => {},
      );
    connection.release();
  }
  // Notification errors after a successful insert must never change submission success.
  try {
    let to = [];
    if (kind === "career")
      to = recipients(
        (await one("getCareerPageContent")).email ||
          process.env.MAIL_HR_FALLBACK,
      );
    else if (kind === "contact")
      to = recipients(contact.content.notification_email);
    else {
      try {
        to = recipients(
          (
            await rows(
              "SELECT notification_email FROM product_enquiry_settings ORDER BY id ASC LIMIT 1",
            )
          )[0]?.notification_email,
        );
      } catch (e) {
        if (e.code !== "ER_NO_SUCH_TABLE") throw e;
      }
      if (!to.length)
        to = recipients((await contactData(true)).content.notification_email);
    }
    const fields = { Name: data.name, Email: data.email, Phone: data.phone };
    if (kind !== "career") fields.Company = data.company_name;
    if (job) fields.Position = job.job_title;
    if (product)
      fields.Product = (
        product.product_name +
        " " +
        (product.grade || "")
      ).trim();
    if (data.enquiry_type) fields["Enquiry type"] = data.enquiry_type;
    const subject = job
      ? "Job Application: " + job.job_title + " - " + data.name
      : product
        ? "New product enquiry: " + fields.Product
        : "New Enquiry: " + data.company_name + " - " + data.name;
    const sent = await notify({
      to,
      subject,
      title:
        kind === "career"
          ? "New job application"
          : kind === "product"
            ? "New product enquiry"
            : "New website enquiry",
      intro:
        kind === "career"
          ? "The resume is attached to this email."
          : kind === "product"
            ? "A visitor asked about " + fields.Product + "."
            : "Someone sent the contact form.",
      messageLabel: kind === "contact" ? "Requirement" : "Message",
      fields,
      message: data.message,
      replyTo: { address: data.email, name: data.name },
      attachments: stored
        ? [{ filename: meta.original, path: stored.fullPath }]
        : [],
    });
    if (kind === "product" && sent)
      await rows("UPDATE product_enquiries SET email_sent=1 WHERE id=?", [
        saved.insertId,
      ]);
  } catch (error) {
    console.error(
      "Post-save notification failed.",
      error.code || "NOTIFICATION_ERROR",
    );
  }
  return ok();
};

export const submitContact = submitForm("contact");
export const submitProductEnquiry = submitForm("product");
export const submitCareerApplication = submitForm("career");
export const recordVisit = async (req, res) => {
  try {
    res.json(await saveVisit(req, res));
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") return res.json({ counted: false });
    throw error;
  }
};

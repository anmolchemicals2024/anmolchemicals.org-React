import { HttpError } from "../utils/errors.js";
export const clean = (value) =>
  typeof value === "string"
    ? value
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
        .replace(/\r\n?/g, "\n")
        .trim()
    : "";
export const validEmail = (s) =>
  typeof s === "string" &&
  s.length <= 150 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export function validateFields(body, kind) {
  const fields = {};
  for (const key of [
    "name",
    "email",
    "phone",
    "company_name",
    "enquiry_type",
    "message",
    "job_id",
    "product_id",
  ])
    fields[key] = clean(body[key]);
  for (const key of ["name", "email", "phone", "company_name", "enquiry_type"])
    fields[key] = fields[key].replace(/\s+/g, " ");
  const errors = {};
  if (fields.name.length < 2 || fields.name.length > 150)
    errors.name = "Name must be 2 to 150 characters.";
  if (!validEmail(fields.email))
    errors.email = "Please enter a valid email address.";
  const digits = fields.phone.replace(/\D/g, "");
  if (
    !/^[0-9+\-().\s]{7,30}$/.test(fields.phone) ||
    digits.length < 7 ||
    digits.length > 15
  )
    errors.phone = "Please enter a valid phone number (7 to 15 digits).";
  if (
    kind !== "career" &&
    (!fields.company_name || fields.company_name.length > 255)
  )
    errors.company_name = "Company name is required (maximum 255 characters).";
  if (fields.message.length > 2000 || (kind === "career" && !fields.message))
    errors.message =
      "Please enter " +
      (kind === "career" ? "a short message of " : "a message of ") +
      "up to 2000 characters.";
  if (kind === "career" && !/^[1-9]\d*$/.test(fields.job_id))
    errors.job_id = "Please select a position.";
  if (kind === "product" && !/^[1-9]\d*$/.test(fields.product_id))
    errors.product_id = "Please select a product.";
  if (Object.keys(errors).length)
    throw new HttpError(422, "Please correct the highlighted fields.", errors);
  return fields;
}

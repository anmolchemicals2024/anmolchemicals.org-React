import { brandEmail } from "../utils/email-template.js";
import nodemailer from "nodemailer";
import { validEmail } from "../validators/forms.js";
export const recipients = (value) =>
  String(value || "")
    .split(/[\s,;]+/)
    .filter(validEmail);
export const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export async function notify({
  to,
  subject,
  fields,
  message,
  replyTo,
  attachments = [],
  title,
  intro,
  messageLabel,
}) {
  if (!to.length || !process.env.MAIL_HOST) {
    console.warn(
      "Notification was not delivered: SMTP or recipient configuration is missing.",
    );
    return false;
  }
  try {
    const transport = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT || 587),
      secure: process.env.MAIL_SECURE === "ssl",
      requireTLS: process.env.MAIL_SECURE === "tls",
      auth: process.env.MAIL_USER
        ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASSWORD }
        : undefined,
      connectionTimeout: 10000,
      socketTimeout: 15000,
    });
    const table = Object.entries(fields)
      .map(
        ([k, v]) =>
          `<tr><th style="text-align:left;padding:12px;border-bottom:1px solid #eee">${escape(k)}</th><td style="padding:12px;border-bottom:1px solid #eee">${escape(v)}</td></tr>`,
      )
      .join("");
    await transport.sendMail({
      from: {
        address: process.env.MAIL_FROM,
        name: process.env.MAIL_FROM_NAME || "Anmol Chemicals Private Limited",
      },
      to,
      replyTo,
      subject: subject.replace(/[\r\n]/g, " "),
      attachments,
      html: brandEmail(
        title || subject,
        intro || "",
        fields,
        message,
        replyTo.address,
        messageLabel,
      ),
      text:
        Object.entries(fields)
          .map(([k, v]) => `${k}: ${v}`)
          .join("\n") +
        "\n\n" +
        message,
    });
    return true;
  } catch (error) {
    console.error("Notification delivery failed.", error.code || "SMTP_ERROR");
    return false;
  }
}

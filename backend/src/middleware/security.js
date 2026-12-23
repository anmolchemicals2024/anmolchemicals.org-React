import { HttpError } from "../utils/errors.js";
import { siteUrl } from "../config/env.js";
export function sameOrigin(req, res, next) {
  const origin = req.get("origin"),
    allowed = [new URL(siteUrl).origin];
  if (process.env.NODE_ENV !== "production")
    allowed.push("http://localhost:5173", "http://127.0.0.1:5173");
  if (
    req.get("sec-fetch-site") === "cross-site" ||
    (origin && !allowed.includes(origin))
  )
    return next(
      new HttpError(403, "Please submit this form from this website."),
    );
  if (req.get("x-anmol-form") !== "1")
    return next(
      new HttpError(403, "Please reload the page and submit the form again."),
    );
  next();
}
export async function verifyCaptcha(token, ip) {
  if (typeof token !== "string" || !token || token.length > 4096)
    throw new HttpError(422, "Please confirm that you are not a robot.", {
      captcha: "Please tick the security checkbox.",
    });
  if (!process.env.RECAPTCHA_SECRET_KEY)
    throw new HttpError(
      503,
      "The security check is not configured. Please contact us directly.",
    );
  let data;
  try {
    const response = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: token,
          remoteip: ip,
        }),
        signal: AbortSignal.timeout(10000),
      },
    );
    data = await response.json();
  } catch {
    throw new HttpError(
      503,
      "The security check is unavailable. Please try again.",
    );
  }
  if (
    !data.success ||
    (process.env.RECAPTCHA_HOSTNAME &&
      data.hostname !== process.env.RECAPTCHA_HOSTNAME)
  )
    throw new HttpError(
      422,
      "reCAPTCHA verification failed. Please try again.",
      { captcha: "Please tick the security checkbox again." },
    );
}

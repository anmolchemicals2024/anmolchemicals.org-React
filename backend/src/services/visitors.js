import { createHmac } from "node:crypto";
import maxmind from "maxmind";
import { pool, rows } from "../config/database.js";
import { mountPath } from "../config/env.js";
import { today } from "../models/contentModel.js";
let reader;
export async function recordVisit(req, res) {
  const agent = req.get("user-agent") || "",
    day = today();
  if (
    !agent ||
    /bot|crawl|spider|slurp|bing|yandex|baidu|duckduck|facebookexternalhit|facebot|whatsapp|telegram|preview|monitor|uptime|pingdom|lighthouse|gtmetrix|headless|phantom|python|curl|wget|java\/|libwww|go-http|okhttp|scrapy|httpclient|axios|node-fetch/i.test(
      agent,
    ) ||
    req.cookies.vc_day === day
  )
    return { counted: false };
  if (
    !process.env.VISITOR_SECRET ||
    process.env.VISITOR_SECRET.startsWith("replace_")
  )
    return { counted: false };
  const hash = createHmac("sha256", process.env.VISITOR_SECRET + "|" + day)
    .update(req.ip + "|" + agent)
    .digest("hex")
    .slice(0, 16);
  let country = "ZZ";
  if (process.env.VISITOR_GEO_DB) {
    try {
      reader ||= await maxmind.open(process.env.VISITOR_GEO_DB);
      const code = reader.get(req.ip)?.country?.iso_code;
      if (/^[A-Z]{2}$/.test(code)) country = code;
    } catch {}
  }
  const connection = await pool.getConnection();
  let counted = false;
  try {
    await connection.beginTransaction();
    const seen = await rows(
      "INSERT IGNORE INTO visitor_seen (visit_date,visitor_hash) VALUES (?,?)",
      [day, hash],
      connection,
    );
    counted = seen.affectedRows === 1;
    if (counted) {
      await rows(
        "INSERT INTO visitor_daily (visit_date,country_code,visits) VALUES (?,?,1) ON DUPLICATE KEY UPDATE visits=visits+1",
        [day, country],
        connection,
      );
      await rows(
        "UPDATE visitor_total SET total_visits=total_visits+1 WHERE id=1",
        [],
        connection,
      );
    }
    await connection.commit();
  } catch (e) {
    await connection.rollback();
    throw e;
  } finally {
    connection.release();
  }
  const midnight = new Date(day + "T00:00:00+05:30");
  midnight.setUTCDate(midnight.getUTCDate() + 1);
  res.cookie("vc_day", day, {
    expires: midnight,
    path: mountPath || "/",
    httpOnly: true,
    sameSite: "lax",
    secure: req.secure,
  });
  if (counted) {
    const claim = await rows(
      "UPDATE visitor_total SET last_cleanup=? WHERE id=1 AND (last_cleanup IS NULL OR last_cleanup < ?)",
      [day, day],
    );
    if (claim.affectedRows === 1)
      await rows("DELETE FROM visitor_seen WHERE visit_date < ?", [day]);
  }
  return { counted };
}

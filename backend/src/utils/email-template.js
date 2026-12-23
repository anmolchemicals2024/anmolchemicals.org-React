const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function brandEmail(
  title,
  intro,
  fields,
  message,
  replyTo,
  label = "Message",
) {
  const font = "font-family:'Segoe UI',Roboto,Arial,sans-serif;";
  const rows = Object.entries(fields)
    .map(([key, value]) => {
      let text = String(value ?? "").trim() ? esc(value) : "-";
      if (key === "Email" && text !== "-")
        text = `<a href="mailto:${text}" style="color:#0277BD">${text}</a>`;
      return `<tr><td width="130" valign="top" style="${font}padding:11px 8px 11px 0;border-bottom:1px solid #E3EAF0;font-size:13px;color:#5F6B76">${esc(key)}</td><td valign="top" style="${font}padding:11px 0;border-bottom:1px solid #E3EAF0;font-size:15px;font-weight:600;color:#111111;word-break:break-word">${text}</td></tr>`;
    })
    .join("");
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date());
  const mailto =
    "mailto:" +
    esc(replyTo) +
    "?subject=" +
    encodeURIComponent("Re: " + title + " - Anmol Chemicals");
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#EEF5FA"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EEF5FA"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="max-width:600px"><tr><td bgcolor="#03A9F4" style="${font}padding:22px 32px;font-size:24px;font-weight:700;color:#FFFFFF">Anmol Chemicals</td></tr><tr><td bgcolor="#111111" style="${font}padding:8px 32px;font-size:12px;color:#FFFFFF">Excipients Par Excellence</td></tr><tr><td style="${font}padding:28px 32px 4px;font-size:22px;font-weight:700;color:#111111">${esc(title)}</td></tr><tr><td style="${font}padding:0 32px 16px;font-size:14px;line-height:21px;color:#5F6B76">${esc(intro)}</td></tr><tr><td style="padding:0 32px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table></td></tr><tr><td style="padding:22px 32px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="4" bgcolor="#03A9F4">&nbsp;</td><td bgcolor="#F3F9FD" style="${font}padding:14px 16px;font-size:14px;line-height:22px;color:#263238;word-break:break-word"><b>${esc(label)}</b><br>${message ? esc(message).replace(/\n/g, "<br>") : "-"}</td></tr></table></td></tr><tr><td align="center" style="padding:26px 32px 30px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#0277BD" align="center" style="padding:13px 30px"><a href="${mailto}" style="${font}font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none">Reply by email</a></td></tr></table></td></tr><tr><td bgcolor="#111111" align="center" style="${font}padding:18px 32px;font-size:12px;line-height:19px;color:#C9D1D8">5th Floor, Times Towers, Kamala Mills Compound, Lower Parel (W), Mumbai 400013<br>Sent automatically from the website form on ${esc(date)}</td></tr></table></td></tr></table></body></html>`;
}

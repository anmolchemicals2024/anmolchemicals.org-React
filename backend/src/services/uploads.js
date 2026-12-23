import path from "node:path";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import yauzl from "yauzl";
import { fileTypeFromBuffer } from "file-type";
import { serverRoot } from "../config/env.js";
import { HttpError } from "../utils/errors.js";
export async function validateResume(file) {
  const fail = () => {
    throw new HttpError(
      422,
      "Please upload a valid PDF, DOC or DOCX resume (up to 5 MB).",
      { resume: "Please upload a valid PDF, DOC or DOCX resume (up to 5 MB)." },
    );
  };
  if (!file?.buffer?.length || file.buffer.length > 5 * 1024 * 1024) fail();
  const ext = path.extname(file.originalname).toLowerCase().slice(1),
    b = file.buffer;
  if (!["pdf", "doc", "docx"].includes(ext)) fail();
  const detected = await fileTypeFromBuffer(b);
  if (
    ext === "pdf" &&
    (!b.subarray(0, 1024).includes(Buffer.from("%PDF-")) ||
      detected?.mime !== "application/pdf")
  )
    fail();
  if (
    ext === "doc" &&
    !b.subarray(0, 8).equals(Buffer.from("d0cf11e0a1b11ae1", "hex"))
  )
    fail();
  if (ext === "docx") {
    const valid = await new Promise((resolve) =>
      yauzl.fromBuffer(b, { lazyEntries: true }, (err, zip) => {
        if (err) return resolve(false);
        let found = false,
          count = 0;
        zip.on("error", () => {
          zip.close();
          resolve(false);
        });
        zip.on("entry", (entry) => {
          if (++count > 2000) {
            zip.close();
            return resolve(false);
          }
          if (entry.fileName === "word/document.xml") found = true;
          zip.readEntry();
        });
        zip.on("end", () => resolve(found));
        zip.readEntry();
      }),
    );
    if (!valid) fail();
  }
  const original = path
    .basename(file.originalname.replace(/\\/g, "/"))
    .replace(/[\x00-\x1f\x7f]/g, "")
    .slice(0, 190);
  return { ext, original };
}
export async function storeResume(file, meta) {
  const directory = path.resolve(
    serverRoot,
    process.env.RESUME_DIR || "private/resumes",
  );
  const publicDirectory = path.resolve(serverRoot, "../client");
  if (
    directory === publicDirectory ||
    directory.startsWith(publicDirectory + path.sep)
  )
    throw new Error("Resume directory must be outside the client directory");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const name = randomBytes(16).toString("hex") + "." + meta.ext,
    fullPath = path.join(directory, name);
  await writeFile(fullPath, file.buffer, { flag: "wx", mode: 0o600 });
  return { name, fullPath, remove: () => unlink(fullPath) };
}

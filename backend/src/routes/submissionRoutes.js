import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import { sameOrigin } from "../middleware/security.js";
import { submitContact, submitProductEnquiry, submitCareerApplication, recordVisit } from "../controllers/submissionController.js";

export const submissionRoutes = Router();
const formLimit = rateLimit({
  windowMs: 60000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many submissions. Please try again shortly.",
  },
});
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 15, parts: 16, fieldSize: 8192 },
});

submissionRoutes.post("/contact", sameOrigin, formLimit, submitContact);
submissionRoutes.post(
  "/product-enquiries", sameOrigin, formLimit, submitProductEnquiry,
);
submissionRoutes.post(
  "/career-applications",
  sameOrigin,
  formLimit,
  upload.single("resume"),
  submitCareerApplication,
);
submissionRoutes.post("/visits", sameOrigin, recordVisit);

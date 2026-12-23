import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { randomBytes } from "node:crypto";
import { mountPath } from "../config/env.js";
import { search, searchForEnquiry } from "../controllers/searchController.js";

export const searchRoutes = Router();
searchRoutes.use((req, res, next) => {
  let id = req.signedCookies?.anmol_search_session;
  if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id)) {
    id = randomBytes(16).toString("hex");
    res.cookie("anmol_search_session", id, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.secure,
      signed: true,
      path: mountPath || "/",
    });
  }
  req.searchSession = id;
  next();
});
const searchLimit = rateLimit({
  windowMs: 60000,
  limit: 60,
  keyGenerator: (req) => req.searchSession,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many searches. Please try again shortly.",
    items: [],
  },
});
searchRoutes.get("/search", searchLimit, search);
searchRoutes.get("/product-search", searchLimit, searchForEnquiry);

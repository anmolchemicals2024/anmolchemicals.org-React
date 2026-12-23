import { Router } from "express";
import { rows } from "../config/database.js";
import { siteData } from "../models/contentModel.js";
import { contentRoutes } from "./contentRoutes.js";
import { searchRoutes } from "./searchRoutes.js";
import { submissionRoutes } from "./submissionRoutes.js";

export const api = Router();
api.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

api.get("/health", (req, res) => res.json({ status: "ok" }));
api.get("/ready", async (req, res) => {
  await rows("SELECT 1");
  res.json({ status: "ok" });
});
api.get("/site", async (req, res) => res.json(await siteData()));

api.use(contentRoutes);
api.use(searchRoutes);
api.use(submissionRoutes);
api.use((req, res) =>
  res.status(404).json({ success: false, message: "API route not found." }),
);

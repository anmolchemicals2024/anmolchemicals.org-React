import { pool, rows } from "./config/database.js";
import { query } from "./models/contentModel.js";
try {
  await rows("SELECT 1");
  for (const fn of [
    "getActiveGrades",
    "getActiveMainCategories",
    "getSiteSettings",
    "getHomeContent",
    "getAboutUsContent",
    "getOurVisionContent",
    "getCareerPageContent",
    "getActiveCareerJobs",
    "getContactPageContent",
    "getBlogPageContent",
    "getActiveDmfSections",
    "getActiveEvents",
  ]) {
    const result = await query(fn);
    console.log(fn + ": OK (" + result.length + " rows)");
  }
} catch (e) {
  console.error(
    "Database check failed: " +
      (e.code || "CONNECTION_ERROR") +
      ". Configure server/.env with the existing MySQL database.",
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}

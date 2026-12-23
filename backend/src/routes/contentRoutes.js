import { Router } from "express";
import * as controller from "../controllers/contentController.js";

// Read endpoints grouped by the public pages they power.
export const contentRoutes = Router();
contentRoutes.get("/page", controller.getPage);
contentRoutes.get("/home", controller.getHome);
contentRoutes.get("/about", controller.getAbout);
contentRoutes.get("/vision", controller.getVision);
contentRoutes.get("/categories", controller.getCategories);
contentRoutes.get("/categories/:slug", controller.getCategory);
contentRoutes.get("/subcategories/:slug", controller.getSubcategory);
contentRoutes.get("/products", controller.getProducts);
contentRoutes.get("/products/:slug", controller.getProduct);
contentRoutes.get("/grades", controller.getGrades);
contentRoutes.get("/certificates", controller.getCertificates);
contentRoutes.get("/events", controller.getEvents);
contentRoutes.get("/events/:slug", controller.getEvent);
contentRoutes.get("/careers", controller.getCareers);
contentRoutes.get("/contact", controller.getContact);
contentRoutes.get("/blogs", controller.getBlogs);
contentRoutes.get("/blogs/:slug", controller.getBlog);
contentRoutes.get("/dmf", controller.getDmf);
contentRoutes.get("/seo/:slug", controller.getSeo);

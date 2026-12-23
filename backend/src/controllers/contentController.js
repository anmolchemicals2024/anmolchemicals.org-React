import * as model from "../models/contentModel.js";
import { loadPage } from "./pageController.js";

const send = (load) => async (req, res) => res.json(await load(req));
export const getPage = send((req) =>
  loadPage(typeof req.query.url === "string" ? req.query.url : "/"),
);
export const getHome = send(() => model.homeData());
export const getAbout = send(() => model.aboutData());
export const getVision = send(() => model.visionData());
export const getCategories = send(() => model.query("getActiveMainCategories"));
export const getCategory = send((req) =>
  model.categoryData(req.params.slug, req.query),
);
export const getSubcategory = send((req) =>
  model.categoryData(req.params.slug, req.query, true),
);
export const getProducts = send(() =>
  model.query("getAllActiveProductsWithLinks"),
);
export const getProduct = send((req) =>
  model.productData(req.params.slug, req.query),
);
export const getGrades = send(() => model.query("getActiveGrades"));
export const getCertificates = send(() => model.query("getActiveCertificates"));
export const getEvents = send((req) => model.eventsData(req.query.slug));
export const getEvent = send((req) => model.eventsData(req.params.slug));
export const getCareers = send(() => model.careerData());
export const getContact = send(() => model.contactData());
export const getBlogs = send((req) => model.blogsData(req.query));
export const getBlog = send((req) => model.blogData(req.params.slug));
export const getDmf = send(() => model.dmfData());
export const getSeo = send((req) => model.pageSeo(req.params.slug));

import { searchProducts } from "../models/productModel.js";

export const search = async (req, res) =>
  res.json(await searchProducts(req.query.q));
export const searchForEnquiry = async (req, res) =>
  res.json(await searchProducts(req.query.q, true));

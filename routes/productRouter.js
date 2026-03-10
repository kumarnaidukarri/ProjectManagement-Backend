import express from "express";
const productRouter = express.Router();

import {
  getAllProducts,
  addNewProduct,
  updateProduct,
  deleteProduct,
  bulkUploadProducts,
} from "../controllers/productController.js";
import multerUploadMiddleware from "../middlewares/multer.js";

// Get all products
productRouter.get("/", getAllProducts);

// Add new product
productRouter.post("/", addNewProduct);

// Update a product
productRouter.patch("/:id", updateProduct);

// Delete a product
productRouter.delete("/:id", deleteProduct);

// Bulk upload API - accepts a CSV file. adds multiple products into DB.
productRouter.post(
  "/bulk-upload",
  multerUploadMiddleware.single("file"),
  bulkUploadProducts,
);

export default productRouter;

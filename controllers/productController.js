import fs from "fs";
import csvParser from "csv-parser";

// my modules
import productModel from "../models/product.js";
import { categoriesArr } from "../utils/constants.js";

/* Controller Functions */
// Get all products
const getAllProducts = async (req, res) => {
  console.log("Get all products API");

  try {
    const products = await productModel.find({});
    console.log(products);

    return res.json({ success: true, data: products });
  } catch (err) {
    console.log(err);
    return res.send({ success: false, message: err.message });
  }
};

// Add new product
const addNewProduct = async (req, res) => {
  console.log("Add a new product API");

  try {
    const { name, sku, price, quantity, category } = req.body;

    if (!name || !sku || price === undefined || !category) {
      return res.send({ success: false, message: "All fields are required" });
    }

    // checks SKU already exists in DB .
    const existingProduct = await productModel.findOne({ sku: sku });
    if (existingProduct) {
      return res.send({ success: false, message: "SKU must be unique" });
    }

    // add product to DB
    const product = await productModel.create({
      name,
      sku,
      price,
      quantity,
      category,
    });

    return res.json({ success: true, data: product });
  } catch (err) {
    console.log(err);
    return res.send({ success: false, message: err.message });
  }
};

// Update a product
const updateProduct = async (req, res) => {
  console.log("Update a product API");

  try {
    const { id } = req.params;

    const updatedProduct = await productModel.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    return res.json({ success: true, data: updatedProduct });
  } catch (err) {
    console.log(err);
    return res.send({ success: false, message: err.message });
  }
};

// Delete a product
const deleteProduct = async (req, res) => {
  console.log("Delete a product API");

  try {
    const { id } = req.params;

    const deletedProduct = await productModel.findByIdAndDelete(id);

    return res.json({
      success: true,
      message: "Product deleted successfully",
      data: deletedProduct,
    });
  } catch (err) {
    console.log(err);
    return res.send({ success: false, message: err.message });
  }
};

// Bulk upload API - accepts a CSV file. adds multiple products into DB.
const bulkUploadProducts = async (req, res) => {
  console.log("Upload multiple products API");

  let csvFilePath;

  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    csvFilePath = req.file.path;

    /* Nodejs reads the file chunk by chunk using Stream.
       CSV parser will read each line and convert it to an JS object */

    const validProducts = [];

    // *** SUMMARY REPORT
    const summary = { totalRows: 0, inserted: 0, failed: 0, errors: [] };

    const stream = fs.createReadStream(csvFilePath).pipe(csvParser());
    stream
      .on("data", (row) => {
        summary.totalRows++;
        let errors = [];

        const name = row.name?.trim();
        const sku = row.sku?.trim();
        const price = Number(row.price);
        const quantity = row.quantity ? Number(row.quantity) : 1;
        const category = row.category?.trim().toLowerCase();

        // Validations
        if (!name || name.length < 3) errors.push("Invalid name");
        if (!sku) errors.push("SKU required");
        if (isNaN(price)) errors.push("Invalid price");
        if (row.quantity && isNaN(Number(row.quantity)))
          errors.push("Invalid quantity");
        if (!categoriesArr.includes(category?.trim().toLowerCase())) {
          errors.push("Invalid category");
        }

        if (errors.length > 0) {
          summary.failed++;
          summary.errors.push({
            row: summary.totalRows,
            data: row,
            reason: errors.join(", "),
          });
        } else {
          validProducts.push({ name, sku, price, quantity, category });
        }
      })
      .on("end", async () => {
        try {
          if (validProducts.length === 0) {
            if (csvFilePath && fs.existsSync(csvFilePath)) {
              fs.unlinkSync(csvFilePath);
            }
            return res.json({
              success: false,
              message: "No valid products to insert",
              summary,
            });
          }
          // Insert products into the database
          const insertedProducts = await productModel.insertMany(
            validProducts,
            {
              ordered: false,
            },
          );
          summary.inserted = insertedProducts.length;

          if (csvFilePath && fs.existsSync(csvFilePath)) {
            fs.unlinkSync(csvFilePath); // removes the uploaded file
          }

          return res.json({
            success: true,
            message: "Products uploaded successfully",
            summary: summary,
          });
        } catch (err) {
          console.error(err);
          if (csvFilePath && fs.existsSync(csvFilePath)) {
            fs.unlinkSync(csvFilePath);
          }

          return res.json({
            success: false,
            message: err.message,
          });
        }
      })
      .on("error", (err) => {
        console.error("CSV stream error:", err);

        if (csvFilePath && fs.existsSync(csvFilePath)) {
          fs.unlinkSync(csvFilePath);
        }

        return res.status(500).json({
          success: false,
          message: "Error processing CSV file",
        });
      });
    // end is fired when the 'whole file' is read and parsed.
  } catch (err) {
    console.error(err);
    return res.send({ success: false, message: err.message });
  }
};

export {
  getAllProducts,
  addNewProduct,
  updateProduct,
  deleteProduct,
  bulkUploadProducts,
};

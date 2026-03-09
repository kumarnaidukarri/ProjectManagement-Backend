import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

// my modules
import { categoriesArr } from "../utils/constants.js";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      min: 3,
      max: 50,
      lowercase: true,
      required: true,
      trim: true,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, default: 0, min: 0 },
    category: {
      type: String,
      required: true,
      lowercase: true,
      validate: {
        validator: function (value) {
          return categoriesArr.includes(value);
        },
        message: (props) => `${props.value} is not a valid category`,
      },
    },
  },
  { timestamps: true },
);

const productModel = mongoose.model("Product", productSchema);
export default productModel;

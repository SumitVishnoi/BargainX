import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: String,
    basePrice: Number,
    minPrice: Number,
    targetPrice: Number,
    category: String,
  },
  { timestamps: true },
);

const productModel = mongoose.model("Product", productSchema);

export default productModel;

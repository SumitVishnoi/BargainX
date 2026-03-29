import productModel from "../models/product.model.js";


function generatePricing(basePrice) {
  const minFactor = Math.random() * (0.80 - 0.65) + 0.65;
  const targetFactor = Math.random() * (0.95 - 0.80) + 0.80;

  const minPrice = Math.floor(basePrice * minFactor);
  const targetPrice = Math.floor(basePrice * targetFactor);

  return { minPrice, targetPrice };
}

export const createProduct = async (req, res) => {
  try {
    const { name, basePrice } = req.body;

     if (!name || !basePrice) {
      return res.status(400).json({
        message: "name and basePrice are required"
      });
    }

     const { minPrice, targetPrice } = generatePricing(basePrice);

    const product = await productModel.create({
      name,
      basePrice,
      minPrice,
      targetPrice,
    });

    res.status(201).json({
      message: "Product created",
      product: {
        _id: product._id,
        name: product.name,
        basePrice: product.basePrice
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

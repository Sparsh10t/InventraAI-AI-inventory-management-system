import { Product } from "../models/Product.js";
import { Sales } from "../models/Sales.js";

export const sellProduct = async (req, res) => {
  try {
    const { productId, quantitySold } = req.body;
    const qty = Number(quantitySold);

    if (!Number.isInteger(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "quantitySold must be a positive integer",
      });
    }

    // Atomic conditional stock decrement scoped to the authenticated owner
    const product = await Product.findOneAndUpdate(
      {
        _id: productId,
        userId: req.user._id,
        quantity: { $gte: qty },
      },
      { $inc: { quantity: -qty } },
      { new: true }
    );

    if (!product) {
      const existing = await Product.findOne({
        _id: productId,
        userId: req.user._id,
      });

      if (!existing) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Not enough stock",
      });
    }

    const sale = await Sales.create({
      userId: req.user._id,
      productId: product._id,
      productName: product.name,
      quantitySold: qty,
      totalPrice: qty * product.price,
    });

    res.status(201).json({
      success: true,
      sale,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getSales = async (req, res) => {
  try {

    const sales = await Sales.find({
  userId: req.user._id,
}).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      sales,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
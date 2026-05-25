import mongoose from "mongoose";

import Cart from "../models/Cart.js";

import Product from "../models/Product.js";


// Calculate total using aggregation
const calculateTotal =
  async (userId) => {

    const totalResult =
      await Cart.aggregate([

        {
          $match: {

            userId:
              new mongoose.Types.ObjectId(
                userId
              )
          }
        },

        {
          $unwind: "$items"
        },

        {
          $lookup: {

            from: "products",

            localField:
              "items.productId",

            foreignField: "_id",

            as: "product"
          }
        },

        {
          $unwind: "$product"
        },

        {
          $group: {

            _id: "$_id",

            totalPrice: {

              $sum: {

                $multiply: [

                  "$product.price",

                  "$items.quantity"
                ]
              }
            }
          }
        }
      ]);

    return (
      totalResult[0]
        ?.totalPrice || 0
    );
  };


// Add to cart
export const addToCart =
  async (req, res) => {

    try {

      const {
        userId,
        productId,
        quantity
      } = req.body;

      if (
        !userId ||
        !productId
      ) {

        return res.status(400).json({

          message:
            "User ID and Product ID are required"
        });
      }

      // Find product
      const product =
        await Product.findById(
          productId
        ).lean();

      if (!product) {

        return res.status(404).json({

          message:
            "Product not found"
        });
      }

      // Find cart
      let cart =
        await Cart.findOne({
          userId
        });

      // Create cart
      if (!cart) {

        cart =
          await Cart.create({

            userId,

            items: [
              {
                productId,

                quantity:
                  quantity || 1
              }
            ]
          });
      }

      else {

        // Check existing item
        const existingItem =
          await Cart.findOne({

            userId,

            items: {
              $elemMatch: {
                productId
              }
            }
          });

        // Increase quantity
        if (existingItem) {

          await Cart.updateOne(

            {
              userId,

              "items.productId":
                productId
            },

            {
              $inc: {

                "items.$.quantity":
                  quantity || 1
              }
            }
          );
        }

        // Add new item
        else {

          await Cart.updateOne(

            { userId },

            {
              $push: {

                items: {

                  productId,

                  quantity:
                    quantity || 1
                }
              }
            }
          );
        }
      }

      // Populate cart
      const populatedCart =
        await Cart.findOne({
          userId
        }).populate(
          "items.productId"
        );

      // Aggregation total
      populatedCart.totalPrice =
        await calculateTotal(
          userId
        );

      await populatedCart.save();

      res.status(200).json({

        message:
          "Product added to cart",

        items:
          populatedCart.items,

        totalPrice:
          populatedCart.totalPrice
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Get cart
export const getCart =
  async (req, res) => {

    try {

      const { userId } =
        req.params;

      const cart =
        await Cart.findOne({
          userId
        }).populate(
          "items.productId"
        );

      if (!cart) {

        return res.status(200).json({

          items: [],

          totalPrice: 0
        });
      }

      // Aggregation total
      cart.totalPrice =
        await calculateTotal(
          userId
        );

      await cart.save();

      res.status(200).json({

        items:
          cart.items,

        totalPrice:
          cart.totalPrice
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Increase quantity
export const increaseCartQty =
  async (req, res) => {

    try {

      const {
        userId,
        productId
      } = req.params;

      const cart =
        await Cart.findOne({

          userId,

          items: {
            $elemMatch: {
              productId
            }
          }
        });

      if (!cart) {

        return res.status(404).json({

          message:
            "Product not found in cart"
        });
      }

      // Increase quantity
      await Cart.updateOne(

        {
          userId,

          "items.productId":
            productId
        },

        {
          $inc: {

            "items.$.quantity": 1
          }
        }
      );

      // Populate cart
      const populatedCart =
        await Cart.findOne({
          userId
        }).populate(
          "items.productId"
        );

      // Calculate total
      populatedCart.totalPrice =
        await calculateTotal(
          userId
        );

      await populatedCart.save();

      res.status(200).json({

        message:
          "Quantity increased",

        items:
          populatedCart.items,

        totalPrice:
          populatedCart.totalPrice
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Decrease quantity
export const decreaseCartQty =
  async (req, res) => {

    try {

      const {
        userId,
        productId
      } = req.params;

      const cart =
        await Cart.findOne({

          userId,

          items: {
            $elemMatch: {
              productId
            }
          }
        });

      if (!cart) {

        return res.status(404).json({

          message:
            "Product not found in cart"
        });
      }

      // Find item quantity
      const item =
        cart.items.find(

          (item) =>

            item.productId
              .toString() ===
            productId.toString()
        );

      // Prevent below 1
      if (
        item.quantity > 1
      ) {

        await Cart.updateOne(

          {
            userId,

            "items.productId":
              productId
          },

          {
            $inc: {

              "items.$.quantity": -1
            }
          }
        );
      }

      // Populate cart
      const populatedCart =
        await Cart.findOne({
          userId
        }).populate(
          "items.productId"
        );

      // Calculate total
      populatedCart.totalPrice =
        await calculateTotal(
          userId
        );

      await populatedCart.save();

      res.status(200).json({

        message:
          "Quantity decreased",

        items:
          populatedCart.items,

        totalPrice:
          populatedCart.totalPrice
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Remove item
export const removeFromCart =
  async (req, res) => {

    try {

      const {
        userId,
        productId
      } = req.params;

      const cart =
        await Cart.findOne({
          userId
        });

      if (!cart) {

        return res.status(404).json({

          message:
            "Cart not found",

          items: [],

          totalPrice: 0
        });
      }

      // Remove item
      await Cart.updateOne(

        { userId },

        {
          $pull: {

            items: {

              productId:
                new mongoose.Types.ObjectId(
                  productId
                )
            }
          }
        }
      );

      // Populate cart
      const populatedCart =
        await Cart.findOne({
          userId
        }).populate(
          "items.productId"
        );

      // Calculate total
      populatedCart.totalPrice =
        await calculateTotal(
          userId
        );

      await populatedCart.save();

      res.status(200).json({

        message:
          "Product removed from cart",

        items:
          populatedCart.items,

        totalPrice:
          populatedCart.totalPrice
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Clear cart
export const clearCart =
  async (req, res) => {

    try {

      const { userId } =
        req.params;

      const cart =
        await Cart.findOne({
          userId
        });

      if (!cart) {

        return res.status(200).json({

          message:
            "Cart already empty",

          items: [],

          totalPrice: 0
        });
      }

      // Clear cart
      await Cart.updateOne(

        { userId },

        {
          $set: {

            items: [],

            totalPrice: 0
          }
        }
      );

      res.status(200).json({

        message:
          "Cart cleared",

        items: [],

        totalPrice: 0
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
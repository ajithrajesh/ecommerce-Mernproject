import mongoose from "mongoose";

import Wishlist from "../models/Wishlist.js";

import Product from "../models/Product.js";


// Common aggregation pipeline
const getPopulatedWishlist =
  async (userId) => {

    const wishlists =
      await Wishlist.aggregate([

        {
          $match: {

            userId:
              new mongoose.Types.ObjectId(
                userId
              )
          }
        },

        {
          $lookup: {

            from: "products",

            localField:
              "items.productId",

            foreignField: "_id",

            as: "products"
          }
        }
      ]);

    if (
      wishlists.length === 0
    ) {

      return [];
    }

    const wishlist =
      wishlists[0];

    // Replace map() using for loop
    const formattedItems = [];

    for (
      let i = 0;
      i < wishlist.items.length;
      i++
    ) {

      let matchedProduct =
        null;

      for (
        let j = 0;
        j < wishlist.products.length;
        j++
      ) {

        if (

          wishlist.products[j]
            ._id.toString() ===

          wishlist.items[i]
            .productId.toString()
        ) {

          matchedProduct =
            wishlist.products[j];

          break;
        }
      }

      formattedItems.push({

        ...wishlist.items[i],

        productId:
          matchedProduct
      });
    }

    return formattedItems;
  };


// Add to wishlist
export const addToWishlist =
  async (req, res) => {

    try {

      const {
        userId,
        productId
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

      // Product active check
      if (!product.isActive) {

        return res.status(400).json({

          message:
            "Product is not available"
        });
      }

      // Find wishlist
      let wishlist =
        await Wishlist.findOne({
          userId
        });

      // Create wishlist
      if (!wishlist) {

        await Wishlist.create({

          userId,

          items: [
            {
              productId
            }
          ]
        });
      }

      else {

        // Replace some() using MongoDB
        const existingItem =
          await Wishlist.findOne({

            userId,

            items: {
              $elemMatch: {
                productId
              }
            }
          });

        if (existingItem) {

          const items =
            await getPopulatedWishlist(
              userId
            );

          return res.status(200).json({

            message:
              "Product already in wishlist",

            items
          });
        }

        // Replace push() using MongoDB
        await Wishlist.updateOne(

          { userId },

          {
            $push: {

              items: {
                productId
              }
            }
          }
        );
      }

      const items =
        await getPopulatedWishlist(
          userId
        );

      res.status(200).json({

        message:
          "Added to wishlist",

        items
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Get wishlist
export const getWishlist =
  async (req, res) => {

    try {

      const { userId } =
        req.params;

      const items =
        await getPopulatedWishlist(
          userId
        );

      res.status(200).json({
        items
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Remove from wishlist
export const removeFromWishlist =
  async (req, res) => {

    try {

      const {
        userId,
        productId
      } = req.params;

      const wishlist =
        await Wishlist.findOne({
          userId
        });

      if (!wishlist) {

        return res.status(404).json({

          message:
            "Wishlist not found",

          items: []
        });
      }

      // Replace filter() using MongoDB
      await Wishlist.updateOne(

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

      const items =
        await getPopulatedWishlist(
          userId
        );

      res.status(200).json({

        message:
          "Removed from wishlist",

        items
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Clear wishlist
export const clearWishlist =
  async (req, res) => {

    try {

      const { userId } =
        req.params;

      const wishlist =
        await Wishlist.findOne({
          userId
        });

      if (!wishlist) {

        return res.status(200).json({

          message:
            "Wishlist already empty",

          items: []
        });
      }

      // Replace manual clear
      await Wishlist.updateOne(

        { userId },

        {
          $set: {

            items: []
          }
        }
      );

      res.status(200).json({

        message:
          "Wishlist cleared",

        items: []
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
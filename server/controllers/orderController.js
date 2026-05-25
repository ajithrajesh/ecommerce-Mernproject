import mongoose from "mongoose";

import Order from "../models/Order.js";

import User from "../models/User.js";


export const getUserOrders =
  async (req, res) => {

    try {

      const { userId } =
        req.params;

      if (!userId) {

        return res.status(400).json({

          message:
            "User ID is required"
        });
      }

      // Find user
      const user =
        await User.findById(
          userId
        ).lean();

      if (!user) {

        return res.status(404).json({

          message:
            "User not found"
        });
      }

      // Aggregation pipeline
      const orders =
        await Order.aggregate([

          // Match user orders
          {
            $match: {

              userId:
                new mongoose.Types.ObjectId(
                  userId
                )
            }
          },

          // Latest first
          {
            $sort: {

              createdAt: -1
            }
          },

          // Split items
          {
            $unwind: "$items"
          },

          // Populate product
          {
            $lookup: {

              from: "products",

              localField:
                "items.productId",

              foreignField: "_id",

              as: "product"
            }
          },

          // Convert product array to object
          {
            $unwind: {

              path: "$product",

              preserveNullAndEmptyArrays:
                true
            }
          },

          // Replace productId with populated product
          {
            $project: {

              userId: 1,

              totalAmount: 1,

              address: 1,

              paymentStatus: 1,

              orderStatus: 1,

              createdAt: 1,

              updatedAt: 1,

              item: {

                _id:
                  "$items._id",

                quantity:
                  "$items.quantity",

                productId:
                  "$product"
              }
            }
          },

          // Group orders back
          {
            $group: {

              _id: "$_id",

              userId: {
                $first:
                  "$userId"
              },

              totalAmount: {
                $first:
                  "$totalAmount"
              },

              address: {
                $first:
                  "$address"
              },

              paymentStatus: {
                $first:
                  "$paymentStatus"
              },

              orderStatus: {
                $first:
                  "$orderStatus"
              },

              createdAt: {
                $first:
                  "$createdAt"
              },

              updatedAt: {
                $first:
                  "$updatedAt"
              },

              items: {
                $push:
                  "$item"
              }
            }
          },

          // Sort again after grouping
          {
            $sort: {

              createdAt: -1
            }
          }
        ]);

      res.status(200).json({

        orders
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
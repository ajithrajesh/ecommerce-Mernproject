import mongoose from "mongoose";

import Cart from "../models/Cart.js";

import Order from "../models/Order.js";

import User from "../models/User.js";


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

            totalAmount: {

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
        ?.totalAmount || 0
    );
  };


// Create order items using aggregation
const createOrderItems =
  async (userId) => {

    const result =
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
          $project: {

            _id: 0,

            productId:
              "$items.productId",

            quantity:
              "$items.quantity"
          }
        }
      ]);

    return result;
  };


// Address validation
const validateAddress =
  (address) => {

    if (!address) {

      return "Address is required";
    }

    if (
      !address.name ||
      !address.name.trim()
    ) {

      return "Name is required";
    }

    if (
      !address.street ||
      !address.street.trim()
    ) {

      return "Street is required";
    }

    if (
      !address.city ||
      !address.city.trim()
    ) {

      return "City is required";
    }

    if (
      !address.state ||
      !address.state.trim()
    ) {

      return "State is required";
    }

    if (
      !address.zip ||
      !address.zip.trim()
    ) {

      return "ZIP code is required";
    }

    if (
      !address.phone ||

      !/^\d{10}$/.test(
        address.phone
      )
    ) {

      return
        "Enter a valid 10-digit phone number";
    }

    return null;
  };


// Place order
export const placeOrder =
  async (req, res) => {

    try {

      const {
        userId,
        address
      } = req.body;

      if (!userId) {

        return res.status(400).json({

          message:
            "User ID is required"
        });
      }

      // Validate address
      const addressError =
        validateAddress(
          address
        );

      if (addressError) {

        return res.status(400).json({

          message:
            addressError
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

      // User active check
      if (!user.isActive) {

        return res.status(403).json({

          message:
            "Your account is deactivated"
        });
      }

      // User blocked check
      if (user.isBlocked) {

        return res.status(403).json({

          message:
            "Your account is blocked"
        });
      }

      // Find populated cart
      const cart =
        await Cart.findOne({
          userId
        }).populate(
          "items.productId"
        );

      if (
        !cart ||
        cart.items.length === 0
      ) {

        return res.status(400).json({

          message:
            "Cart is empty"
        });
      }

      // Aggregation total
      const totalAmount =
        await calculateTotal(
          userId
        );

      // Replace map() using aggregation
      const orderItems =
        await createOrderItems(
          userId
        );

      // Create order
      const order =
        await Order.create({

          userId,

          items:
            orderItems,

          totalAmount,

          address,

          paymentStatus:
            "Paid",

          orderStatus:
            "Pending"
        });

      // Clear cart using MongoDB operator
      await Cart.updateOne(

        { userId },

        {
          $set: {

            items: [],

            totalPrice: 0
          }
        }
      );

      // Populate order
      const populatedOrder =
        await Order.findById(
          order._id
        ).populate(
          "items.productId"
        );

      res.status(201).json({

        message:
          "Payment Successful!",

        order:
          populatedOrder,

        cart: {

          items: [],

          totalPrice: 0
        }
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
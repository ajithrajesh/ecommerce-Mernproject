import mongoose from "mongoose";

import User from "../models/User.js";


// =====================================
// GET ALL USERS
// Admin Users Listing
// =====================================
export const getAllUsers =
  async (req, res) => {

    try {

      const {
        search = "",
        page = 1,
        limit = 7
      } = req.query;

      // Pagination
      const pageNumber =
        Number(page);

      const limitNumber =
        Number(limit);

      const skip =
        (pageNumber - 1) *
        limitNumber;

      // Aggregation
      const users =
        await User.aggregate([

          // Exclude admins
          {
            $match: {

              role:
                "user",

              username: {

                $regex:
                  search,

                $options: "i"
              }
            }
          },

          // Latest users first
          {
            $sort: {

              createdAt: -1
            }
          },

          // Pagination
          {
            $facet: {

              users: [

                {
                  $skip:
                    skip
                },

                {
                  $limit:
                    limitNumber
                },

                {
                  $project: {

                    password: 0
                  }
                }
              ],

              totalCount: [

                {
                  $count:
                    "count"
                }
              ]
            }
          }
        ]);

      const userData =
        users[0]
          ?.users || [];

      const totalUsers =
        users[0]
          ?.totalCount[0]
          ?.count || 0;

      const totalPages =
        Math.ceil(
          totalUsers /
          limitNumber
        );

      res.status(200).json({

        users:
          userData,

        totalPages,

        currentPage:
          pageNumber,

        totalUsers
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// =====================================
// BLOCK / UNBLOCK USER
// =====================================
export const toggleBlockUser =
  async (req, res) => {

    try {

      // Find user
      const user =
        await User.findById(
          req.params.id
        );

      if (!user) {

        return res.status(404).json({

          message:
            "User not found"
        });
      }

      // Toggle block
      const updatedUser =
        await User.findByIdAndUpdate(

          req.params.id,

          {
            $set: {

              isBlocked:
                !user.isBlocked
            }
          },

          {
            returnDocument:
              "after"
          }
        ).select("-password");

      res.status(200).json({

        message:
          updatedUser.isBlocked

            ? "User blocked"

            : "User unblocked",

        user:
          updatedUser
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// =====================================
// ACTIVATE / DEACTIVATE USER
// =====================================
export const toggleActiveUser =
  async (req, res) => {

    try {

      // Find user
      const user =
        await User.findById(
          req.params.id
        );

      if (!user) {

        return res.status(404).json({

          message:
            "User not found"
        });
      }

      // Toggle active
      const updatedUser =
        await User.findByIdAndUpdate(

          req.params.id,

          {
            $set: {

              isActive:
                !user.isActive
            }
          },

          {
            returnDocument:
              "after"
          }
        ).select("-password");

      res.status(200).json({

        message:
          updatedUser.isActive

            ? "User activated"

            : "User deactivated",

        user:
          updatedUser
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// =====================================
// GET SINGLE USER DETAILS
// =====================================
export const getSingleUserDetails =
  async (req, res) => {

    try {

      const userId =
        new mongoose.Types.ObjectId(
          req.params.id
        );

      // Aggregation
      const user =
        await User.aggregate([

          {
            $match: {

              _id:
                userId
            }
          },

          // Orders lookup
          {
            $lookup: {

              from: "orders",

              localField:
                "_id",

              foreignField:
                "userId",

              as: "orders"
            }
          },

          // Total spent
          {
            $addFields: {

              totalOrders: {

                $size:
                  "$orders"
              },

              totalSpent: {

                $sum:
                  "$orders.totalAmount"
              }
            }
          },

          // Remove password
          {
            $project: {

              password: 0
            }
          }
        ]);

      if (
        user.length === 0
      ) {

        return res.status(404).json({

          message:
            "User not found"
        });
      }

      res.status(200).json(
        user[0]
      );

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
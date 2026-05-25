import mongoose from "mongoose";

import User from "../models/User.js";


export const getSingleUser =
  async (req, res) => {

    try {

      const { id } =
        req.params;

      // Aggregation pipeline
      const users =
        await User.aggregate([

          // Match user
          {
            $match: {

              _id:
                new mongoose.Types.ObjectId(
                  id
                )
            }
          },

          // Remove password
          {
            $project: {

              password: 0
            }
          }
        ]);

      const user = users[0];

      if (!user) {

        return res.status(404).json({

          message:
            "User not found"
        });
      }

      res.status(200).json(
        user
      );

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
import jwt from "jsonwebtoken";

import User from "../models/User.js";


// ==============================
// ADMIN LOGIN
// ==============================
export const adminLogin =
  async (req, res) => {

    try {

      const {
        email,
        password
      } = req.body;

      // Find admin
      const admin =
        await User.findOne({

          email,

          role: "admin"
        });

      if (!admin) {

        return res.status(404).json({

          success: false,

          message:
            "Admin not found"
        });
      }

      // Check password
      if (
        password !==
        admin.password
      ) {

        return res.status(401).json({

          success: false,

          message:
            "Invalid password"
        });
      }

      // Blocked check
      if (admin.isBlocked) {

        return res.status(403).json({

          success: false,

          message:
            "Admin blocked"
        });
      }

      // Active check
      if (!admin.isActive) {

        return res.status(403).json({

          success: false,

          message:
            "Admin deactivated"
        });
      }

      // Generate JWT
      const token =
        jwt.sign(

          {
            id:
              admin._id,

            role:
              admin.role
          },

          process.env.JWT_SECRET ||
            "secretKey",

          {
            expiresIn:
              "7d"
          }
        );

      // Response
      res.status(200).json({

        success: true,

        message:
          "Admin login successful",

        token,

        admin: {

          _id:
            admin._id,

          username:
            admin.username,

          email:
            admin.email,

          role:
            admin.role
        }
      });

    } catch (error) {

      res.status(500).json({

        success: false,

        message:
          error.message
      });
    }
  };
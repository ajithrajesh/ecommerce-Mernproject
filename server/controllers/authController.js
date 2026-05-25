import bcrypt from "bcryptjs";

import jwt from "jsonwebtoken";

import User from "../models/User.js";


// Email validation regex
const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// Register user
export const registerUser =
  async (req, res) => {

    try {

      const {
        email,
        password,
        confirmPassword
      } = req.body;

      // Validate fields
      if (
        !email ||
        !password ||
        !confirmPassword
      ) {

        return res.status(400).json({

          message:
            "Please fill all fields"
        });
      }

      // Validate email
      if (
        !emailRegex.test(email)
      ) {

        return res.status(400).json({

          message:
            "Please enter a valid email address"
        });
      }

      // Password match
      if (
        password !==
        confirmPassword
      ) {

        return res.status(400).json({

          message:
            "Passwords do not match"
        });
      }

      // Password length
      if (
        password.length < 4
      ) {

        return res.status(400).json({

          message:
            "Password must be at least 4 characters"
        });
      }

      const lowerEmail =
        email.toLowerCase();

      // Aggregation check existing user
      const existingUser =
        await User.aggregate([

          {
            $match: {

              email:
                lowerEmail
            }
          },

          {
            $project: {

              _id: 1
            }
          }
        ]);

      if (
        existingUser.length > 0
      ) {

        return res.status(400).json({

          message:
            "Email already registered"
        });
      }

      // Username generation
      const username =
        lowerEmail
          .split("@")[0];

      // Hash password
      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );

      // Create user
      const user =
        await User.create({

          username,

          email:
            lowerEmail,

          password:
            hashedPassword
        });

      // Response payload
      const userData = {

        _id:
          user._id,

        username:
          user.username,

        email:
          user.email,

        role:
          user.role,

        isActive:
          user.isActive,

        isBlocked:
          user.isBlocked
      };

      res.status(201).json({

        message:
          "Registration successful",

        user:
          userData
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// Login user
export const loginUser =
  async (req, res) => {

    try {

      const {
        email,
        password
      } = req.body;

      // Validate fields
      if (
        !email ||
        !password
      ) {

        return res.status(400).json({

          message:
            "Please fill all fields"
        });
      }

      const lowerEmail =
        email.toLowerCase();

      // Aggregation find user
      const users =
        await User.aggregate([

          {
            $match: {

              email:
                lowerEmail
            }
          },

          {
            $project: {

              username: 1,

              email: 1,

              password: 1,

              role: 1,

              isActive: 1,

              isBlocked: 1
            }
          }
        ]);

      const user =
        users[0];

      if (!user) {

        return res.status(400).json({

          message:
            "Invalid email or password"
        });
      }

      // Compare password
      const isMatch =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!isMatch) {

        return res.status(400).json({

          message:
            "Invalid email or password"
        });
      }

      // Active check
      if (!user.isActive) {

        return res.status(403).json({

          message:
            "Your account is deactivated"
        });
      }

      // Blocked check
      if (user.isBlocked) {

        return res.status(403).json({

          message:
            "Your account is blocked"
        });
      }

      // JWT token
      const token =
        jwt.sign(

          {
            id:
              user._id,

            role:
              user.role
          },

          process.env.JWT_SECRET ||
            "secretKey",

          {
            expiresIn:
              "7d"
          }
        );

      // Response payload
      const userData = {

        _id:
          user._id,

        username:
          user.username,

        email:
          user.email,

        role:
          user.role,

        isActive:
          user.isActive,

        isBlocked:
          user.isBlocked
      };

      res.status(200).json({

        message:
          "Login successful",

        token,

        user:
          userData
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
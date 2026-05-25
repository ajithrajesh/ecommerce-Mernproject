import express from "express";

import User from "../models/User.js";

import {
  adminLogin
} from "../controllers/adminController.js";

const router =
  express.Router();


// ADMIN LOGIN
router.post(
  "/login",
  adminLogin
);


// CREATE ADMIN
router.post(

  "/create-admin",

  async (req, res) => {

    try {

      const admin =
        await User.create({

          username:
            "Admin",

          email:
            "admin@gmail.com",

          password:
            "123456",

          role:
            "admin"
        });

      res.status(201).json({

        success:
          true,

        admin
      });

    } catch (error) {

      res.status(500).json({

        success:
          false,

        message:
          error.message
      });
    }
  }
);

export default router;
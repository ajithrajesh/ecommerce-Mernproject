import express from "express";

import upload from "../config/cloudinary.js";

const router =
  express.Router();


// =====================================
// IMAGE UPLOAD
// =====================================
router.post(

  "/",

  upload.single("image"),

  async (req, res) => {

    try {

      // FILE CHECK
      if (!req.file) {

        return res.status(400).json({

          success: false,

          message:
            "No image uploaded"
        });
      }

      res.status(200).json({

        success: true,

        imageUrl:
          req.file.path
      });

    } catch (error) {


      res.status(500).json({

        success: false,

        message:
          error.message
      });
    }
  }
);

export default router;
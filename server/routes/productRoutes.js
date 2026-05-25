import express from "express";

import {
  getProducts,
  getSingleProduct,
  addProduct,
  updateProduct,
  toggleProductStatus
} from "../controllers/productController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();


// ==============================
// PUBLIC ROUTES
// ==============================

// Get all products
router.get(
  "/",
  getProducts
);

// Get single product
router.get(
  "/:id",
  getSingleProduct
);


// ==============================
// ADMIN ROUTES
// ==============================

// Add product
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  addProduct
);

// Update product
router.patch(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateProduct
);

// Activate / deactivate product
router.patch(
  "/status/:id",
  authMiddleware,
  adminMiddleware,
  toggleProductStatus
);


export default router;
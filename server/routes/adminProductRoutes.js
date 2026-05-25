import express from "express";

import {
  getAdminProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
  getAdminSingleProduct
} from "../controllers/adminProductController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import adminMiddleware from "../middleware/adminMiddleware.js";

const router =
  express.Router();


// =====================================
// GET ALL PRODUCTS
// =====================================
router.get(

  "/",

  authMiddleware,

  adminMiddleware,

  getAdminProducts
);


// =====================================
// GET SINGLE PRODUCT
// =====================================
router.get(

  "/:id",

  authMiddleware,

  adminMiddleware,

  getAdminSingleProduct
);


// =====================================
// ADD PRODUCT
// =====================================
router.post(

  "/",

  authMiddleware,

  adminMiddleware,

  addProduct
);


// =====================================
// UPDATE PRODUCT
// =====================================
router.patch(

  "/:id",

  authMiddleware,

  adminMiddleware,

  updateProduct
);


// =====================================
// DELETE PRODUCT
// =====================================
router.delete(

  "/:id",

  authMiddleware,

  adminMiddleware,

  deleteProduct
);


// =====================================
// TOGGLE STATUS
// =====================================
router.patch(

  "/toggle/:id",

  authMiddleware,

  adminMiddleware,

  toggleProductStatus
);


export default router;
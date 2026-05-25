import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  clearWishlist
} from "../controllers/wishlistController.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  addToWishlist
);

router.get(
  "/:userId",
  authMiddleware,
  getWishlist
);

router.delete(
  "/:userId/:productId",
  authMiddleware,
  removeFromWishlist
);

router.delete(
  "/clear/:userId",
  authMiddleware,
  clearWishlist
);

export default router;
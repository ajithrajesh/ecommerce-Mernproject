import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  addToCart,
  getCart,
  increaseCartQty,
  decreaseCartQty,
  removeFromCart,
  clearCart
} from "../controllers/cartController.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  addToCart
);

router.get(
  "/:userId",
  authMiddleware,
  getCart
);

router.patch(
  "/increase/:userId/:productId",
  authMiddleware,
  increaseCartQty
);

router.patch(
  "/decrease/:userId/:productId",
  authMiddleware,
  decreaseCartQty
);

router.delete(
  "/clear/:userId",
  authMiddleware,
  clearCart
);

router.delete(
  "/:userId/:productId",
  authMiddleware,
  removeFromCart
);

export default router;
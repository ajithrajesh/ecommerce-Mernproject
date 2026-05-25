import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  getUserOrders
} from "../controllers/orderController.js";

const router = express.Router();

router.get(
  "/:userId",
  authMiddleware,
  getUserOrders
);

export default router;
import express from "express";

import {

  getAdminOrders,

  updateOrderStatus,

  deleteOrder

} from "../controllers/adminOrderController.js";


const router =
  express.Router();


// =====================================
// GET ALL ORDERS
// =====================================
router.get(
  "/",
  getAdminOrders
);


// =====================================
// UPDATE ORDER STATUS
// =====================================
router.patch(
  "/:id",
  updateOrderStatus
);


// =====================================
// DELETE ORDER
// =====================================
router.delete(
  "/:id",
  deleteOrder
);


export default router;
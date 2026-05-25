import express from "express";

import {
  getDashboardData
} from "../controllers/adminDashboardController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import adminMiddleware from "../middleware/adminMiddleware.js";

const router =
  express.Router();


// =====================================
// ADMIN DASHBOARD
// =====================================
router.get(

  "/",

  authMiddleware,

  adminMiddleware,

  getDashboardData
);


export default router;
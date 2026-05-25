import express from "express";

import {
  getAllUsers,
  toggleBlockUser,
  toggleActiveUser,
  getSingleUserDetails
} from "../controllers/adminUserController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import adminMiddleware from "../middleware/adminMiddleware.js";

const router =
  express.Router();


// =====================================
// GET ALL USERS
// =====================================
router.get(

  "/",

  authMiddleware,

  adminMiddleware,

  getAllUsers
);


// =====================================
// BLOCK / UNBLOCK USER
// =====================================
router.patch(

  "/block/:id",

  authMiddleware,

  adminMiddleware,

  toggleBlockUser
);


// =====================================
// ACTIVATE / DEACTIVATE USER
// =====================================
router.patch(

  "/active/:id",

  authMiddleware,

  adminMiddleware,

  toggleActiveUser
);


// =====================================
// GET SINGLE USER DETAILS
// =====================================
router.get(

  "/:id",

  authMiddleware,

  adminMiddleware,

  getSingleUserDetails
);


export default router;
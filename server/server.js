import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";

import connectDB from "./config/db.js";

import { v2 as cloudinary } from "cloudinary";

import multer from "multer";

import { CloudinaryStorage } from "multer-storage-cloudinary";

import cartRoutes from "./routes/cartRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

import adminRoutes from "./routes/adminRoutes.js";

import adminOrderRoutes from "./routes/adminOrderRoutes.js";
import adminUserRoutes from "./routes/adminUserRoutes.js";
import adminDashboardRoutes from "./routes/adminDashboardRoutes.js";
import adminProductRoutes from "./routes/adminProductRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";





connectDB();

const app = express();

app.use(cors());

app.use(express.json());


// Test route
app.get("/", (req, res) => {

  res.send("API Running");
});


// ==============================
// USER ROUTES
// ==============================

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/cart",
  cartRoutes
);

app.use(
  "/api/products",
  productRoutes
);

app.use(
  "/api/orders",
  orderRoutes
);

app.use(
  "/api/users",
  userRoutes
);

app.use(
  "/api/wishlist",
  wishlistRoutes
);

app.use(
  "/api/checkout",
  checkoutRoutes
);


// ==============================
// ADMIN ROUTES
// ==============================
app.use(
  "/api/upload",
  uploadRoutes
);
app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/admin/orders",
  adminOrderRoutes
);

app.use(
  "/api/admin/users",
  adminUserRoutes
);

app.use(
  "/api/admin/dashboard",
  adminDashboardRoutes
);

app.use(
  "/api/admin/products",
  adminProductRoutes
);











// ==============================
// SERVER
// ==============================

const PORT =
  process.env.PORT || 3002;

app.listen(PORT, () => {

  console.log(
    `Server running on ${PORT}`
  );
});
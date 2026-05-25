import mongoose from "mongoose";

import Product from "../models/Product.js";


// ==============================
// GET ALL PRODUCTS
// Admin Product Listing
// ==============================
export const getProducts =
  async (req, res) => {

    try {

      const {
        search = "",
        category = "",
        brand = "",
        status = "",
        page = 1,
        limit = 8,
        sort = "latest"
      } = req.query;

      // Pagination
      const pageNumber =
        Number(page);

      const limitNumber =
        Number(limit);

      const skip =
        (pageNumber - 1) *
        limitNumber;

      // Match stage
      const matchStage = {};

      // Search
      if (search) {

        matchStage.name = {

          $regex: search,

          $options: "i"
        };
      }

      // Category
      if (category) {

        matchStage.category =
          category;
      }

      // Brand
      if (brand) {

        matchStage.brand =
          brand;
      }

      // Active / inactive
      if (status === "active") {

        matchStage.isActive =
          true;
      }

      if (status === "inactive") {

        matchStage.isActive =
          false;
      }

      // Sort stage
      let sortStage = {

        createdAt: -1
      };

      if (sort === "low-high") {

        sortStage = {
          price: 1
        };
      }

      if (sort === "high-low") {

        sortStage = {
          price: -1
        };
      }

      // Aggregation
      const products =
        await Product.aggregate([

          {
            $match:
              matchStage
          },

          {
            $sort:
              sortStage
          },

          {
            $facet: {

              products: [

                {
                  $skip:
                    skip
                },

                {
                  $limit:
                    limitNumber
                }
              ],

              totalCount: [

                {
                  $count:
                    "count"
                }
              ]
            }
          }
        ]);

      // Extract results
      const productData =
        products[0]
          .products;

      const totalProducts =
        products[0]
          .totalCount[0]
          ?.count || 0;

      const totalPages =
        Math.ceil(
          totalProducts /
          limitNumber
        );

      res.status(200).json({

        products:
          productData,

        totalProducts,

        totalPages,

        currentPage:
          pageNumber
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// ==============================
// GET SINGLE PRODUCT
// ==============================
export const getSingleProduct =
  async (req, res) => {

    try {

      const product =
        await Product.aggregate([

          {
            $match: {

              _id:
                new mongoose.Types.ObjectId(
                  req.params.id
                )
            }
          }
        ]);

      if (
        product.length === 0
      ) {

        return res.status(404).json({

          message:
            "Product not found"
        });
      }

      res.status(200).json(
        product[0]
      );

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// ==============================
// ADD PRODUCT
// ==============================
export const addProduct =
  async (req, res) => {

    try {

      const {
        name,
        price,
        category,
        brand,
        image,
        description
      } = req.body;

      // Validation
      if (
        !name ||
        !price ||
        !category ||
        !brand ||
        !image
      ) {

        return res.status(400).json({

          message:
            "Please fill all fields"
        });
      }

      // Duplicate check
      const existingProduct =
        await Product.aggregate([

          {
            $match: {

              name: {

                $regex:
                  `^${name}$`,

                $options: "i"
              },

              brand: {

                $regex:
                  `^${brand}$`,

                $options: "i"
              }
            }
          }
        ]);

      if (
        existingProduct.length > 0
      ) {

        return res.status(400).json({

          message:
            "Product already exists"
        });
      }

      // Create product
      const product =
        await Product.create({

          name,

          price,

          category,

          brand,

          image,

          description,

          isActive: true
        });

      res.status(201).json({

        message:
          "Product added successfully",

        product
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// ==============================
// UPDATE PRODUCT
// ==============================
export const updateProduct =
  async (req, res) => {

    try {

      const {
        name,
        price,
        category,
        brand,
        image,
        description
      } = req.body;

      // Update product
      const updatedProduct =
        await Product.findByIdAndUpdate(

          req.params.id,

          {
            $set: {

              name,

              price,

              category,

              brand,

              image,

              description
            }
          },

          {
            new: true
          }
        );

      if (!updatedProduct) {

        return res.status(404).json({

          message:
            "Product not found"
        });
      }

      res.status(200).json({

        message:
          "Product updated successfully",

        product:
          updatedProduct
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// ==============================
// TOGGLE PRODUCT STATUS
// Active / Inactive
// ==============================
export const toggleProductStatus =
  async (req, res) => {

    try {

      // Find product
      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {

        return res.status(404).json({

          message:
            "Product not found"
        });
      }

      // Toggle status
      const updatedProduct =
        await Product.findByIdAndUpdate(

          req.params.id,

          {
            $set: {

              isActive:
                !product.isActive
            }
          },

          {
            new: true
          }
        );

      res.status(200).json({

        message:
          updatedProduct.isActive
            ? "Product activated"
            : "Product deactivated",

        product:
          updatedProduct
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
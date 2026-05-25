import Product from "../models/Product.js";


// =====================================
// GET ALL PRODUCTS
// =====================================
export const getAdminProducts =
  async (req, res) => {

    try {

      const {
        search = "",
        category = "",
        status = "",
        sort = "",
        page = 1,
        limit = 8
      } = req.query;

      const pageNumber =
        Number(page);

      const limitNumber =
        Number(limit);

      const skip =
        (pageNumber - 1) *
        limitNumber;


      // =====================================
      // MATCH STAGE
      // =====================================
      const matchStage = {};

      // SEARCH
      if (search) {

        matchStage.name = {

          $regex:
            search,

          $options:
            "i"
        };
      }

      // CATEGORY
      if (category) {

        matchStage.category =
          category;
      }

      // STATUS
      if (status === "active") {

        matchStage.isActive =
          true;
      }

      if (status === "inactive") {

        matchStage.isActive =
          false;
      }


      // =====================================
      // SORT STAGE
      // =====================================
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


      // =====================================
      // AGGREGATION
      // =====================================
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


      // =====================================
      // EXTRACT DATA
      // =====================================
      const productData =
        products[0]
          ?.products || [];

      const totalProducts =
        products[0]
          ?.totalCount[0]
          ?.count || 0;

      const totalPages =
        Math.ceil(
          totalProducts /
          limitNumber
        );


      // =====================================
      // RESPONSE
      // =====================================
      res.status(200).json({

        products:
          productData,

        totalPages,

        currentPage:
          pageNumber,

        totalProducts
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// =====================================
// ADD PRODUCT
// =====================================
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

      // VALIDATION
      if (
        !name ||
        !price ||
        !category ||
        !brand ||
        !image
      ) {

        return res.status(400).json({

          message:
            "All fields are required"
        });
      }


      // DUPLICATE CHECK
      const existingProduct =
        await Product.findOne({

          name: {

            $regex:
              `^${name}$`,

            $options:
              "i"
          },

          brand: {

            $regex:
              `^${brand}$`,

            $options:
              "i"
          }
        });


      if (existingProduct) {

        return res.status(400).json({

          message:
            "Product already exists"
        });
      }


      // CREATE PRODUCT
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


// =====================================
// UPDATE PRODUCT
// =====================================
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


      // FIND PRODUCT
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


      // UPDATE PRODUCT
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
            returnDocument:
              "after"
          }
        );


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


// =====================================
// DELETE PRODUCT
// SOFT DELETE
// =====================================
export const deleteProduct =
  async (req, res) => {

    try {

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


      await Product.findByIdAndUpdate(

        req.params.id,

        {
          $set: {

            isActive:
              false
          }
        }
      );


      res.status(200).json({

        message:
          "Product deleted successfully"
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// =====================================
// TOGGLE PRODUCT STATUS
// =====================================
export const toggleProductStatus =
  async (req, res) => {

    try {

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
            returnDocument:
              "after"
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


// =====================================
// GET SINGLE PRODUCT
// =====================================
export const getAdminSingleProduct =
  async (req, res) => {

    try {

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


      res.status(200).json(
        product
      );

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
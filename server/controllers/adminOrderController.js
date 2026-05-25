import Order from "../models/Order.js";


// =====================================
// GET ADMIN ORDERS
// =====================================
export const getAdminOrders =
  async (req, res) => {

    try {

      const {
        page = 1,
        limit = 6,
        search = "",
        status = ""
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

      // STATUS FILTER
      if (status) {

        matchStage.orderStatus =
          status;
      }


      // =====================================
      // AGGREGATION
      // =====================================
      const orders =
        await Order.aggregate([

          // STATUS MATCH
          {
            $match:
              matchStage
          },


          // USER LOOKUP
          {
            $lookup: {

              from: "users",

              localField:
                "userId",

              foreignField:
                "_id",

              as: "user"
            }
          },


          // PRODUCT LOOKUP
          {
            $lookup: {

              from: "products",

              localField:
                "items.productId",

              foreignField:
                "_id",

              as: "products"
            }
          },


          // UNWIND USER
          {
            $unwind: {

              path:
                "$user",

              preserveNullAndEmptyArrays:
                true
            }
          },


          // MAP PRODUCT DATA
          {
            $addFields: {

              items: {

                $map: {

                  input:
                    "$items",

                  as:
                    "item",

                  in: {

                    $mergeObjects: [

                      "$$item",

                      {
                        productId: {

                          $arrayElemAt: [

                            {
                              $filter: {

                                input:
                                  "$products",

                                as:
                                  "product",

                                cond: {

                                  $eq: [

                                    "$$product._id",

                                    "$$item.productId"
                                  ]
                                }
                              }
                            },

                            0
                          ]
                        }
                      }
                    ]
                  }
                }
              }
            }
          },


          // SEARCH
          ...(search

            ? [

                {
                  $match: {

                    "user.username": {

                      $regex:
                        search,

                      $options:
                        "i"
                    }
                  }
                }
              ]

            : []),


          // SORT
          {
            $sort: {

              createdAt: -1
            }
          },


          // PAGINATION
          {
            $facet: {

              orders: [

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
      const orderData =
        orders[0].orders;

      const totalOrders =
        orders[0].totalCount[0]
          ?.count || 0;

      const totalPages =
        Math.ceil(
          totalOrders /
          limitNumber
        );


      // =====================================
      // RESPONSE
      // =====================================
      res.status(200).json({

        orders:
          orderData,

        totalPages,

        currentPage:
          pageNumber
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// =====================================
// UPDATE ORDER STATUS
// =====================================
export const updateOrderStatus =
  async (req, res) => {

    try {

      const { orderStatus } =
        req.body;

      const updatedOrder =
        await Order.findByIdAndUpdate(

          req.params.id,

          {
            $set: {
              orderStatus
            }
          },

          {
            returnDocument:
              "after"
          }
        );

      if (!updatedOrder) {

        return res.status(404).json({

          message:
            "Order not found"
        });
      }

      res.status(200).json({

        message:
          "Order updated successfully",

        order:
          updatedOrder
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };


// =====================================
// DELETE ORDER
// =====================================
export const deleteOrder =
  async (req, res) => {

    try {

      const deletedOrder =
        await Order.findByIdAndDelete(
          req.params.id
        );

      if (!deletedOrder) {

        return res.status(404).json({

          message:
            "Order not found"
        });
      }

      res.status(200).json({

        message:
          "Order deleted successfully"
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
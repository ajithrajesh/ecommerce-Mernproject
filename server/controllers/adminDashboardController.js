import User from "../models/User.js";

import Product from "../models/Product.js";

import Order from "../models/Order.js";


// =====================================
// ADMIN DASHBOARD
// =====================================
export const getDashboardData =
  async (req, res) => {

    try {

      // ==============================
      // USER STATS
      // ==============================
      const userStats =
        await User.aggregate([

          {
            $match: {
              role: "user"
            }
          },

          {
            $group: {

              _id: null,

              totalUsers: {
                $sum: 1
              },

              activeUsers: {
                $sum: {

                  $cond: [

                    {
                      $and: [

                        {
                          $eq: [
                            "$isActive",
                            true
                          ]
                        },

                        {
                          $eq: [
                            "$isBlocked",
                            false
                          ]
                        }
                      ]
                    },

                    1,

                    0
                  ]
                }
              },

              blockedUsers: {
                $sum: {

                  $cond: [

                    {
                      $eq: [
                        "$isBlocked",
                        true
                      ]
                    },

                    1,

                    0
                  ]
                }
              }
            }
          }
        ]);


      // ==============================
      // PRODUCT COUNT
      // ==============================
      const totalProducts =
        await Product.countDocuments();


      // ==============================
      // ORDER STATS
      // ==============================
      const orderStats =
        await Order.aggregate([

          {
            $group: {

              _id: null,

              totalOrders: {
                $sum: 1
              },

              totalEarnings: {
                $sum:
                  "$totalAmount"
              }
            }
          }
        ]);


      // ==============================
      // ORDERS CHART
      // ==============================
      const ordersChart =
        await Order.aggregate([

          {
            $group: {

              _id: {

                $dateToString: {

                  format:
                    "%Y-%m-%d",

                  date:
                    "$createdAt"
                }
              },

              orders: {
                $sum: 1
              }
            }
          },

          {
            $sort: {
              _id: 1
            }
          }
        ]);


      // ==============================
      // EARNINGS CHART
      // ==============================
      const earningsChart =
        await Order.aggregate([

          {
            $group: {

              _id: {

                $dateToString: {

                  format:
                    "%Y-%m-%d",

                  date:
                    "$createdAt"
                }
              },

              earnings: {
                $sum:
                  "$totalAmount"
              }
            }
          },

          {
            $sort: {
              _id: 1
            }
          }
        ]);


      // ==============================
      // RESPONSE
      // ==============================
      res.status(200).json({

        totalUsers:

          userStats[0]
            ?.totalUsers || 0,


        activeUsers:

          userStats[0]
            ?.activeUsers || 0,


        blockedUsers:

          userStats[0]
            ?.blockedUsers || 0,


        totalProducts,


        totalOrders:

          orderStats[0]
            ?.totalOrders || 0,


        totalEarnings:

          orderStats[0]
            ?.totalEarnings || 0,


        ordersChart,


        earningsChart
      });

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };
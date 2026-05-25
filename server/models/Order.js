import mongoose from "mongoose";

const orderSchema =
  new mongoose.Schema(

    {
      userId: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true
      },

      items: [
        {
          productId: {

            type:
              mongoose.Schema.Types.ObjectId,

            ref: "Product",

            required: true
          },

          quantity: {

            type: Number,

            required: true
          }
        }
      ],

      totalAmount: {

        type: Number,

        required: true
      },

      address: {

        name: {
          type: String,
          required: true
        },

        street: {
          type: String,
          required: true
        },

        city: {
          type: String,
          required: true
        },

        state: {
          type: String,
          required: true
        },

        zip: {
          type: String,
          required: true
        },

        phone: {
          type: String,
          required: true
        }
      },

      paymentStatus: {

        type: String,

        default: "Paid"
      },

      orderStatus: {

        type: String,

        default: "Pending"
      }
    },

    {
      timestamps: true
    }
  );

export default mongoose.model(
  "Order",
  orderSchema
);
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        mechanicId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Mechanic",
            default: null
        },

        problemType: {
            type: String,
            required: true
        },

        description: {
            type: String,
            default: ""
        },

        phone: {
            type: String,
            required: true
        },

        priority: {
            type: String,
            default: "Normal"
        },

        vehicleType: {
            type: String,
            default: ""
        },

        vehicleNumber: {
            type: String,
            default: ""
        },

        location: {
            type: String,
            default: ""
        },

        userLatitude: {
            type: Number,
            default: 0
        },

        userLongitude: {
            type: Number,
            default: 0
        },

        status: {
            type: String,
            enum: ["Pending", "Accepted", "On the Way", "Completed", "Cancelled"],
            default: "Pending"
        },

        rating: {
            type: Number,
            default: 0
        },

        review: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
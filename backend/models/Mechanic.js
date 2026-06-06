const mongoose = require("mongoose");

const mechanicSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        serviceType: {
            type: String,
            required: true
        },

        experience: {
            type: String,
            required: true
        },

        latitude: {
            type: Number,
            default: 0
        },

        longitude: {
            type: Number,
            default: 0
        },

        rating: {
            type: Number,
            default: 4.5
        },

        completedJobs: {
            type: Number,
            default: 0
        },

        status: {
            type: String,
            enum: ["available", "busy"],
            default: "available"
        },

        approved: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Mechanic", mechanicSchema);
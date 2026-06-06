const express = require("express");
const jwt = require("jsonwebtoken");

const Request = require("../models/Request");
const Mechanic = require("../models/Mechanic");

const router = express.Router();

function protect(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "No token provided"
        });
    }

    try {
        const token = authHeader.split(" ")[1];
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        res.status(401).json({
            message: "Invalid token"
        });
    }
}

// Create request for logged-in user only
router.post("/", protect, async (req, res) => {
    try {
        const {
            problemType,
            description,
            phone,
            priority,
            vehicleType,
            vehicleNumber,
            location,
            userLatitude,
            userLongitude
        } = req.body;

        if (!problemType || !phone) {
            return res.status(400).json({
                message: "Problem type and phone are required"
            });
        }

        const request = await Request.create({
            userId: req.user.id,
            problemType,
            description,
            phone,
            priority,
            vehicleType,
            vehicleNumber,
            location,
            userLatitude: Number(userLatitude) || 0,
            userLongitude: Number(userLongitude) || 0
        });

        res.status(201).json({
            message: "Assistance request created successfully",
            request
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Only logged-in user's own requests
router.get("/my", protect, async (req, res) => {
    try {
        const requests = await Request.find({
            userId: req.user.id
        })
            .populate({
                path: "mechanicId",
                populate: {
                    path: "userId",
                    select: "name phone email"
                }
            })
            .sort({ createdAt: -1 });

        res.json(requests);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// All pending requests for mechanics
router.get("/pending", protect, async (req, res) => {
    try {
        if (req.user.role !== "mechanic") {
            return res.status(403).json({
                message: "Only mechanics can view pending requests"
            });
        }

        const requests = await Request.find({
            status: "Pending"
        })
            .populate("userId", "name phone email")
            .sort({ createdAt: -1 });

        res.json(requests);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Jobs accepted by logged-in mechanic only
router.get("/mechanic", protect, async (req, res) => {
    try {
        if (req.user.role !== "mechanic") {
            return res.status(403).json({
                message: "Only mechanics can view mechanic jobs"
            });
        }

        const mechanic = await Mechanic.findOne({
            userId: req.user.id
        });

        if (!mechanic) {
            return res.status(404).json({
                message: "Mechanic profile not found"
            });
        }

        const requests = await Request.find({
            mechanicId: mechanic._id
        })
            .populate("userId", "name phone email")
            .sort({ createdAt: -1 });

        res.json(requests);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Mechanic accepts a request
router.put("/:id/accept", protect, async (req, res) => {
    try {
        if (req.user.role !== "mechanic") {
            return res.status(403).json({
                message: "Only mechanics can accept requests"
            });
        }

        const mechanic = await Mechanic.findOne({
            userId: req.user.id
        }).populate("userId", "name phone email");

        if (!mechanic) {
            return res.status(404).json({
                message: "Mechanic profile not found"
            });
        }

        const existingRequest = await Request.findById(req.params.id);

        if (!existingRequest) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        if (existingRequest.status !== "Pending") {
            return res.status(400).json({
                message: "This request is already accepted or completed"
            });
        }

        const request = await Request.findByIdAndUpdate(
            req.params.id,
            {
                mechanicId: mechanic._id,
                status: "Accepted"
            },
            { new: true }
        )
            .populate("userId", "name phone email")
            .populate({
                path: "mechanicId",
                populate: {
                    path: "userId",
                    select: "name phone email"
                }
            });

        await Mechanic.findByIdAndUpdate(mechanic._id, {
            status: "busy"
        });

        res.json({
            message: "Request accepted successfully",
            request
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Mechanic updates status
router.put("/:id/status", protect, async (req, res) => {
    try {
        if (req.user.role !== "mechanic") {
            return res.status(403).json({
                message: "Only mechanics can update request status"
            });
        }

        const { status } = req.body;

        const mechanic = await Mechanic.findOne({
            userId: req.user.id
        });

        if (!mechanic) {
            return res.status(404).json({
                message: "Mechanic profile not found"
            });
        }

        const request = await Request.findOneAndUpdate(
            {
                _id: req.params.id,
                mechanicId: mechanic._id
            },
            { status },
            { new: true }
        );

        if (!request) {
            return res.status(404).json({
                message: "Request not found for this mechanic"
            });
        }

        if (status === "Completed") {
            await Mechanic.findByIdAndUpdate(mechanic._id, {
                status: "available",
                $inc: { completedJobs: 1 }
            });
        }

        res.json({
            message: "Request status updated successfully",
            request
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// User submits review only for their own request
router.put("/:id/review", protect, async (req, res) => {
    try {
        const { rating, review } = req.body;

        const request = await Request.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                rating,
                review
            },
            { new: true }
        );

        if (!request) {
            return res.status(404).json({
                message: "Request not found for this user"
            });
        }

        res.json({
            message: "Review submitted successfully",
            request
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Mechanic = require("../models/Mechanic");

const router = express.Router();

function createToken(user) {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );
}

router.post("/register", async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            role,
            serviceType,
            experience,
            latitude,
            longitude
        } = req.body;

        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            phone,
            role: role || "user"
        });

        let mechanic = null;

        if (user.role === "mechanic") {
            mechanic = await Mechanic.create({
                userId: user._id,
                serviceType: serviceType || "General Service",
                experience: experience || "1 year",
                latitude: Number(latitude) || 0,
                longitude: Number(longitude) || 0
            });
        }

        res.status(201).json({
            message: "Registration successful",
            token: createToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            },
            mechanic
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const mechanic =
            user.role === "mechanic"
                ? await Mechanic.findOne({ userId: user._id })
                : null;

        res.json({
            message: "Login successful",
            token: createToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            },
            mechanic
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
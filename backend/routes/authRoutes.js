const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const router = express.Router();

// Patient Registration
router.post("/register", async (req, res) => {
    try {
        const { patientName, email, phone, password } = req.body;

        if (!patientName || !email || !phone || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            patientName,
            email: email.trim().toLowerCase(),
            phone,
            password: hashedPassword,
            role: "patient"
        });

        await user.save();

        res.status(201).json({
            message: "Registration Successful!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration Failed"
        });
    }
});

// Patient Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user || user.role !== "patient") {
            return res.status(401).json({
                message: "Invalid Login Details"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid Login Details"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login Successful!",
            token,
            user: {
                id: user._id,
                patientName: user.patientName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login Failed"
        });
    }
});

// Separate Admin Login
router.post("/admin-login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and Password Required"
            });
        }

        const admin = await User.findOne({
            email: email.trim().toLowerCase(),
            role: "admin"
        });

        if (!admin) {
            return res.status(401).json({
                message: "Admin Account Not Found"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid Admin Password"
            });
        }

        const token = jwt.sign(
            { id: admin._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Admin Login Successful",
            token,
            user: {
                id: admin._id,
                patientName: admin.patientName,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Admin Login Failed"
        });
    }
});

module.exports = router;
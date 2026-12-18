const express = require("express");
const router = express.Router();

const Appointment = require("../models/Appointment");
const { verifyToken, adminOnly } = require("../middleware/authMiddleware");

// Book Appointment
router.post("/book", async (req, res) => {
    try {
        const appointment = new Appointment(req.body);

        await appointment.save();

        res.status(201).json({
            message: "Appointment Booked Successfully!",
            appointment
        });

    } catch (error) {
        res.status(500).json({
            message: "Appointment Booking Failed",
            error: error.message
        });
    }
});

// Admin Only - Get All Appointments
router.get("/all", verifyToken, adminOnly, async (req, res) => {
    try {
        const appointments = await Appointment.find().sort({ _id: -1 });

        res.status(200).json(appointments);

    } catch (error) {
        res.status(500).json({
            message: "Unable to Fetch Appointments",
            error: error.message
        });
    }
});

module.exports = router;
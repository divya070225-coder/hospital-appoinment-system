const express = require("express");
const router = express.Router();
console.log("🔥 APPOINTMENT ROUTE FILE LOADED 🔥");

const Appointment = require("../models/Appointment");
const { verifyToken, adminOnly } = require("../middleware/authMiddleware");

// Book Appointment
router.post("/book", async (req, res) => {
    console.log("BOOK API REQUEST RECEIVED");
    try {
        console.log("🔥 NEW APPOINTMENT ROUTE WORKING 🔥", req.body);

        const appointment = new Appointment(req.body);

        // Generate Token Number
        const token = "MED" + appointment._id
            .toString()
            .slice(-6)
            .toUpperCase();

        appointment.tokenNumber = token;

        // Save Appointment
        await appointment.save();

        console.log("SAVED APPOINTMENT:", appointment.toObject());

        res.status(201).json({
            message: "Appointment Booked Successfully!",
            appointment: appointment
        });

    } catch (error) {
        console.log("APPOINTMENT ERROR:", error);

        res.status(500).json({
            message: "Appointment Booking Failed",
            error: error.message
        });
    }
});

// Admin - Get All Appointments
router.get("/all", verifyToken, adminOnly, async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .sort({ _id: -1 })
            .lean();

        console.log("ADMIN APPOINTMENTS:", appointments);

        res.status(200).json(appointments);

    } catch (error) {
        console.log("FETCH ERROR:", error);

        res.status(500).json({
            message: "Unable to Fetch Appointments",
            error: error.message
        });
    }
});

module.exports = router;
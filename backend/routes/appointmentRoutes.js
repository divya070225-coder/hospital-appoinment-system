const express = require("express");
const router = express.Router();

const Appointment = require("../models/Appointment");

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

// Get All Appointments
router.get("/all", async (req, res) => {
    try {
        const appointments = await Appointment.find();

        res.status(200).json(appointments);

    } catch (error) {
        res.status(500).json({
            message: "Unable to Fetch Appointments",
            error: error.message
        });
    }
});

module.exports = router;
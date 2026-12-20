const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({

    patientName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    doctor: {
        type: String,
        default: ""
    },

    doctorName: {
        type: String,
        default: ""
    },

    department: {
        type: String,
        default: ""
    },

    date: {
        type: String,
        default: ""
    },

    time: {
        type: String,
        default: ""
    },

    appointmentTime: {
        type: String,
        default: ""
    },

    tokenNumber: {
        type: String,
        default: "Pending"
    },

    message: {
        type: String,
        default: ""
    }

}, {
    timestamps: true,
    strict: false
});

module.exports = mongoose.model("Appointment", appointmentSchema);
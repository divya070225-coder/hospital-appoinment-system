const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    patientName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["patient", "admin"],
        default: "patient"
    }
});

module.exports = mongoose.model("User", userSchema);
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/user");

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            12
        );

        await User.findOneAndUpdate(
            { email },
            {
                $set: {
                    patientName: process.env.ADMIN_NAME,
                    email,
                    phone: process.env.ADMIN_PHONE,
                    password: hashedPassword,
                    role: "admin"
                }
            },
            { upsert: true, new: true }
        );

        console.log("Admin account created/updated successfully!");

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();
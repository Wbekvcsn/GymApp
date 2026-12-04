
const mongoose = require('mongoose');

const trainerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        photo: {
            type: String,
            default: ''
        },

        specialization: {
            type: String,
            required: true,
            trim: true
        },

        experience: {
            type: Number,
            required: true,
            min: 0
        },

        aadhaarNumber: {
            type: String,
            required: true,
            match: /^\d{12}$/,
            select: false
        },

        panNumber: {
            type: String,
            required: true,
            uppercase: true,
            trim: true,
            match: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
            select: false
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const trainerModel =
    mongoose.models.trainers ||
    mongoose.model('trainers', trainerSchema);

module.exports = trainerModel;

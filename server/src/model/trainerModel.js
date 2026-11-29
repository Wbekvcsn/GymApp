
const mongoose = require('mongoose');

const trainerSchema = new mongoose.Schema({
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

    description: {
        type: String,
        required: true,
        trim: true
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

const trainerModel = mongoose.models.trainers ||
    mongoose.model('trainers', trainerSchema);

module.exports = trainerModel;

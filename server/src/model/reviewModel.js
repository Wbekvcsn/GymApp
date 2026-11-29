
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },

    reviewType: {
        type: String,
        enum: ['Gym', 'Plan'],
        required: true
    },

    planId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'membershipplans',
        default: null
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    comment: {
        type: String,
        required: true,
        trim: true
    }

}, {
    timestamps: true
});

const reviewModel = mongoose.models.reviews ||
    mongoose.model('reviews', reviewSchema);

module.exports = reviewModel;

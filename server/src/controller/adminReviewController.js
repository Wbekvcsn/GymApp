
const reviewModel = require('../model/reviewModel');

// Get all reviews (Admin only)
const getAllReviews = async (req, res) => {
    try {
        const { reviewType } = req.query;

        const filter = {};

        if (reviewType) {
            if (!['Gym', 'Plan'].includes(reviewType)) {
                return res.status(400).json({
                    message: 'Invalid review type'
                });
            }

            filter.reviewType = reviewType;
        }

        const reviews = await reviewModel.find(filter)
            .populate('userId', 'firstName lastName email')
            .populate('planId', 'planName')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            totalReviews: reviews.length,
            reviews
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};


// Delete a review (Admin only)
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        const review = await reviewModel.findByIdAndDelete(id);

        if (!review) {
            return res.status(404).json({
                message: 'Review not found'
            });
        }

        return res.status(200).json({
            message: 'Review deleted successfully'
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};

module.exports = {
    getAllReviews,
    deleteReview
};

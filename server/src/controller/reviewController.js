
const reviewModel = require('../model/reviewModel');
const membershipPlanModel = require('../model/membershipPlanModel');

// Submit a review (login required)
const submitReview = async (req, res) => {
    try {
        const { reviewType, planId, rating, comment } = req.body;

        if (!['Gym', 'Plan'].includes(reviewType)) {
            return res.status(400).json({
                message: 'Invalid review type'
            });
        }

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: 'Rating must be between 1 and 5'
            });
        }

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                message: 'Review comment is required'
            });
        }

        let selectedPlanId = null;

        if (reviewType === 'Plan') {
            if (!planId) {
                return res.status(400).json({
                    message: 'Plan ID is required'
                });
            }

            const plan = await membershipPlanModel.findOne({
                _id: planId,
                isActive: true
            });

            if (!plan) {
                return res.status(404).json({
                    message: 'Membership plan not found'
                });
            }

            selectedPlanId = plan._id;
        }

        const review = await reviewModel.create({
            userId: req.user._id,
            reviewType,
            planId: selectedPlanId,
            rating,
            comment: comment.trim()
        });

        return res.status(201).json({
            message: 'Review submitted successfully',
            review
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};


// Get reviews (public)
const getReviews = async (req, res) => {
    try {
        const { reviewType, planId } = req.query;

        const filter = {};

        if (reviewType) {
            if (!['Gym', 'Plan'].includes(reviewType)) {
                return res.status(400).json({
                    message: 'Invalid review type'
                });
            }

            filter.reviewType = reviewType;
        }

        if (planId) {
            filter.planId = planId;
        }

        const reviews = await reviewModel.find(filter)
            .populate('userId', 'name')
            .populate('planId', 'planName')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            reviews
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};

module.exports = {
    submitReview,
    getReviews
};

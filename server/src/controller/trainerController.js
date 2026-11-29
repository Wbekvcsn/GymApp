
const trainerModel = require('../model/trainerModel');

// Admin: Add trainer
const addTrainer = async (req, res) => {
    try {
        const { name, photo, specialization, experience, description } = req.body;

        const trainer = await trainerModel.create({
            name,
            photo,
            specialization,
            experience,
            description
        });

        return res.status(201).json({
            message: 'Trainer added successfully',
            trainer
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};


// Public: Get active trainers
const getTrainers = async (req, res) => {
    try {
        const trainers = await trainerModel.find({
            isActive: true
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            totalTrainers: trainers.length,
            trainers
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};


// Admin: Update trainer
const updateTrainer = async (req, res) => {
    try {
        const { id } = req.params;

        const trainer = await trainerModel.findByIdAndUpdate(
            id,
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        );

        if (!trainer) {
            return res.status(404).json({
                message: 'Trainer not found'
            });
        }

        return res.status(200).json({
            message: 'Trainer updated successfully',
            trainer
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};


// Admin: Deactivate trainer
const deactivateTrainer = async (req, res) => {
    try {
        const { id } = req.params;

        const trainer = await trainerModel.findByIdAndUpdate(
            id,
            { $set: { isActive: false } },
            { new: true }
        );

        if (!trainer) {
            return res.status(404).json({
                message: 'Trainer not found'
            });
        }

        return res.status(200).json({
            message: 'Trainer deactivated successfully'
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};

module.exports = {
    addTrainer,
    getTrainers,
    updateTrainer,
    deactivateTrainer
};

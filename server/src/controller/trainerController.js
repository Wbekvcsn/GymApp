
const trainerModel = require('../model/trainerModel');

const addTrainer = async (req, res) => {
    try {
        console.log('Uploaded file:', req.file);
        console.log('Form data:', req.body);

        const {
            name,
            specialization,
            experience,
            aadhaarNumber,
            panNumber,
            description
        } = req.body;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Trainer photo is required'
            });
        }

        if (
            !name ||
            !specialization ||
            !experience ||
            !aadhaarNumber ||
            !panNumber ||
            !description
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all required fields'
            });
        }

        const trainer = await trainerModel.create({
            name,
            specialization,
            experience: Number(experience),
            aadhaarNumber,
            panNumber,
            description,
            photo: req.file.path
        });

        // Fetch again so select:false fields aren't returned in the response.
        const savedTrainer = await trainerModel.findById(trainer._id);

        return res.status(201).json({
            success: true,
            message: 'Trainer added successfully',
            trainer: savedTrainer
        });

    } catch (error) {
        console.error('Add trainer error:', error);

        return res.status(500).json({
            success: false,
            message: error.message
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

        const {
            name,
            specialization,
            experience,
            aadhaarNumber,
            panNumber,
            description
        } = req.body;

        const updateData = {
            name,
            specialization,
            experience: experience !== undefined
                ? Number(experience)
                : undefined,
            aadhaarNumber,
            panNumber,
            description
        };

        // Remove fields that were not provided
        Object.keys(updateData).forEach((key) => {
            if (updateData[key] === undefined || updateData[key] === '') {
                delete updateData[key];
            }
        });

        // Update photo only if a new image is uploaded
        if (req.file) {
            updateData.photo = req.file.path;
        }

        const trainer = await trainerModel.findByIdAndUpdate(
            id,
            { $set: updateData },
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
        return res.status(400).json({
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

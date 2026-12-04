
const express = require('express');

const {
    adminRegister,
    adminLogin,
    getAllUsers,
    createMembershipPlan,
    getMembershipPlans,
    updateMembershipPlan,
    deleteMembershipPlan,
    getDashboardStats,
    getRecentUsers,
    getPaymentStats,
    getRecentPayments,
    getAllPayments,
    deactivateUser,
    updateUser,
    getAdminProfile,
    updateAdminProfile,
    refreshAdminToken,
    adminLogout,
    changeAdminPassword
} = require('../controller/adminController');

const {
    adminRegisterValidation,
    adminLoginValidation,
    adminChangePasswordValidation
} = require('../validation/adminValidation');

const adminMiddleware = require('../middlewares/adminMiddleware');

const adminReviewController = require('../controller/adminReviewController');
const trainerController = require('../controller/trainerController');
const uploadTrainer = require('../middlewares/uploadTrainer');

const adminRoute = express.Router();


// Admin Authentication
adminRoute.post('/register', adminRegisterValidation, adminRegister);
adminRoute.post('/login', adminLoginValidation, adminLogin);
adminRoute.post('/refresh-token', refreshAdminToken);
adminRoute.post('/logout', adminMiddleware, adminLogout);


// User Management
adminRoute.get('/users', adminMiddleware, getAllUsers);

adminRoute.patch(
    '/users/:id/deactivate',
    adminMiddleware,
    deactivateUser
);

adminRoute.put(
    '/users/:id',
    adminMiddleware,
    updateUser
);


// Membership Plan Management
adminRoute.post(
    '/membership-plan',
    adminMiddleware,
    createMembershipPlan
);

adminRoute.get(
    '/membership-plans',
    adminMiddleware,
    getMembershipPlans
);

adminRoute.put(
    '/membership-plan/:id',
    adminMiddleware,
    updateMembershipPlan
);

adminRoute.delete(
    '/membership-plan/:id',
    adminMiddleware,
    deleteMembershipPlan
);


// Dashboard
adminRoute.get(
    '/dashboard-stats',
    adminMiddleware,
    getDashboardStats
);

adminRoute.get(
    '/recent-users',
    adminMiddleware,
    getRecentUsers
);


// Payment Management
adminRoute.get(
    '/payment-stats',
    adminMiddleware,
    getPaymentStats
);

adminRoute.get(
    '/recent-payments',
    adminMiddleware,
    getRecentPayments
);

adminRoute.get(
    '/payments',
    adminMiddleware,
    getAllPayments
);


// Admin Profile
adminRoute.get(
    '/profile',
    adminMiddleware,
    getAdminProfile
);

adminRoute.put(
    '/profile',
    adminMiddleware,
    updateAdminProfile
);

adminRoute.put(
    '/change-password',
    adminMiddleware,
    adminChangePasswordValidation,
    changeAdminPassword
);


// Review Management
adminRoute.get(
    '/reviews',
    adminMiddleware,
    adminReviewController.getAllReviews
);

adminRoute.delete(
    '/reviews/:id',
    adminMiddleware,
    adminReviewController.deleteReview
);


// Trainer Management
adminRoute.post(
    '/trainers',
    adminMiddleware,
    uploadTrainer.single('photo'),
    trainerController.addTrainer
);

adminRoute.put(
    '/trainers/:id',
    adminMiddleware,
    uploadTrainer.single('photo'),
    trainerController.updateTrainer
);

adminRoute.patch(
    '/trainers/:id/deactivate',
    adminMiddleware,
    trainerController.deactivateTrainer
);


module.exports = adminRoute;

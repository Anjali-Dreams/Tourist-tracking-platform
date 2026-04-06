const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const GuidePost = require('../models/GuidePost');
const IncidentReport = require('../models/IncidentReport');
const Alert = require('../models/Alert');
const Emergency = require('../models/Emergency');

// @desc    Get aggregated admin reports
// @route   GET /api/admin/reports
// @access  Private (Admin only)
router.get('/reports', protect, admin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalTourists = await User.countDocuments({ role: 'tourist' });
        const totalGuides = await User.countDocuments({ role: 'guide' });
        const totalAdmins = await User.countDocuments({ role: 'admin' });
        const totalBookings = await Booking.countDocuments();
        const pendingBookings = await Booking.countDocuments({ status: 'pending' });
        const completedBookings = await Booking.countDocuments({ status: 'completed' });
        const totalReviews = await Review.countDocuments();
        const totalGuidePosts = await GuidePost.countDocuments({ isActive: true });

        let totalIncidents = 0;
        let totalAlerts = 0;
        let totalEmergencies = 0;

        try { totalIncidents = await IncidentReport.countDocuments(); } catch (e) {}
        try { totalAlerts = await Alert.countDocuments(); } catch (e) {}
        try { totalEmergencies = await Emergency.countDocuments(); } catch (e) {}

        res.json({
            users: { total: totalUsers, tourists: totalTourists, guides: totalGuides, admins: totalAdmins },
            bookings: { total: totalBookings, pending: pendingBookings, completed: completedBookings },
            reviews: { total: totalReviews },
            guidePosts: { active: totalGuidePosts },
            incidents: { total: totalIncidents },
            alerts: { total: totalAlerts },
            emergencies: { total: totalEmergencies },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all users with full details
// @route   GET /api/admin/users
// @access  Private (Admin only)
router.get('/users', protect, admin, async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all guides with ratings
// @route   GET /api/admin/guides
// @access  Private (Admin only)
router.get('/guides', protect, admin, async (req, res) => {
    try {
        const guides = await User.find({ role: 'guide' }).select('-password').sort({ createdAt: -1 });
        res.json(guides);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all incident reports
// @route   GET /api/admin/incidents
// @access  Private (Admin only)
router.get('/incidents', protect, admin, async (req, res) => {
    try {
        let incidents = [];
        try {
            incidents = await IncidentReport.find()
                .populate('reportedBy', 'username email')
                .sort({ createdAt: -1 });
        } catch (e) {}
        res.json(incidents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

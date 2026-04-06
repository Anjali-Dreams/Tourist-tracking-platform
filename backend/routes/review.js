const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const User = require('../models/User');

// @desc    Create a review (tourist reviews a guide after booking)
// @route   POST /api/reviews
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { bookingId, rating, comment } = req.body;

        const booking = await Booking.findById(bookingId)
            .populate('guideId', 'username')
            .populate('guidePostId', 'locationName');

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.touristId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to review this booking' });
        }

        if (booking.status !== 'completed') {
            return res.status(400).json({ message: 'Can only review completed bookings' });
        }

        // Check if already reviewed
        const existingReview = await Review.findOne({ bookingId });
        if (existingReview) {
            return res.status(400).json({ message: 'You have already reviewed this booking' });
        }

        const review = await Review.create({
            touristId: req.user._id,
            guideId: booking.guideId._id,
            bookingId,
            touristName: req.user.username,
            guideName: booking.guideId.username,
            rating,
            comment: comment || '',
            locationName: booking.guidePostId?.locationName || booking.locationName || '',
        });

        // Update guide's average rating
        const allReviews = await Review.find({ guideId: booking.guideId._id });
        const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

        await User.findByIdAndUpdate(booking.guideId._id, {
            'guideProfile.averageRating': Math.round(avgRating * 10) / 10,
            'guideProfile.totalReviews': allReviews.length,
        });

        res.status(201).json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get reviews for a guide
// @route   GET /api/reviews/guide/:guideId
// @access  Private
router.get('/guide/:guideId', protect, async (req, res) => {
    try {
        const reviews = await Review.find({ guideId: req.params.guideId })
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all reviews (admin)
// @route   GET /api/reviews/all
// @access  Private (Admin only)
router.get('/all', protect, admin, async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('touristId', 'username email')
            .populate('guideId', 'username email')
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

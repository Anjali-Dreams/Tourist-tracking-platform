const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const Booking = require('../models/Booking');
const GuidePost = require('../models/GuidePost');
const User = require('../models/User');

// @desc    Create a booking (tourist books a guide)
// @route   POST /api/bookings
// @access  Private (Tourist)
router.post('/', protect, async (req, res) => {
    try {
        const { guidePostId, startDate, endDate, message } = req.body;

        const guidePost = await GuidePost.findById(guidePostId).populate('guideId', 'username email contactInfo');
        if (!guidePost) {
            return res.status(404).json({ message: 'Guide post not found' });
        }

        // Calculate days and total cost
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
        const totalCost = guidePost.cost * days;

        const booking = await Booking.create({
            touristId: req.user._id,
            guideId: guidePost.guideId._id,
            guidePostId,
            touristName: req.user.username,
            touristEmail: req.user.email,
            guideName: guidePost.guideId.username,
            guideEmail: guidePost.guideId.email,
            guideContact: guidePost.contactNumber || guidePost.guideId.contactInfo || '',
            locationName: guidePost.locationName,
            startDate: start,
            endDate: end,
            totalCost,
            message: message || '',
            status: 'pending',
        });

        res.status(201).json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get tourist's bookings
// @route   GET /api/bookings/tourist
// @access  Private
router.get('/tourist', protect, async (req, res) => {
    try {
        const bookings = await Booking.find({ touristId: req.user._id })
            .populate('guideId', 'username email guideProfile')
            .populate('guidePostId', 'title locationName cost')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get guide's bookings
// @route   GET /api/bookings/guide
// @access  Private
router.get('/guide', protect, async (req, res) => {
    try {
        const bookings = await Booking.find({ guideId: req.user._id })
            .populate('touristId', 'username email contactInfo')
            .populate('guidePostId', 'title locationName cost')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update booking status (guide confirms/cancels, or marks as completed)
// @route   PUT /api/bookings/:id/status
// @access  Private
router.put('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Guide can confirm/cancel, tourist can cancel
        const isGuide = booking.guideId.toString() === req.user._id.toString();
        const isTourist = booking.touristId.toString() === req.user._id.toString();

        if (!isGuide && !isTourist) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (isTourist && status !== 'cancelled') {
            return res.status(400).json({ message: 'Tourist can only cancel bookings' });
        }

        booking.status = status;
        await booking.save();

        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all bookings (admin)
// @route   GET /api/bookings/all
// @access  Private (Admin only)
router.get('/all', protect, admin, async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('touristId', 'username email')
            .populate('guideId', 'username email')
            .populate('guidePostId', 'title locationName')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

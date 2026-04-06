const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const { protect, admin } = require('../middleware/auth');

// @desc    Trigger SOS alert
// @route   POST /api/alerts/trigger
// @access  Private
router.post('/trigger', protect, async (req, res) => {
    const { location, type } = req.body;
    const { latitude, longitude } = location;

    try {
        const alert = await Alert.create({
            userId: req.user._id,
            location: {
                coordinates: [longitude, latitude],
            },
            type,
            timestamp: Date.now(),
        });

        const populatedAlert = await Alert.findById(alert._id).populate(
            'userId',
            'username email contactInfo'
        );

        const io = req.app.get('io');
        io.emit('alert-new', populatedAlert);

        res.status(201).json(populatedAlert);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get active alerts
// @route   GET /api/alerts/active
// @access  Private/Admin
router.get('/active', protect, admin, async (req, res) => {
    try {
        const alerts = await Alert.find({ status: 'active' })
            .populate('userId', 'username email contactInfo')
            .sort({ timestamp: -1 });
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Resolve alert
// @route   PUT /api/alerts/resolve/:id
// @access  Private/Admin
router.put('/resolve/:id', protect, admin, async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.id);

        if (alert) {
            alert.status = 'resolved';
            alert.resolvedAt = Date.now();
            const updatedAlert = await alert.save();

            const io = req.app.get('io');
            io.emit('alert-resolved', updatedAlert);

            res.json(updatedAlert);
        } else {
            res.status(404).json({ message: 'Alert not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

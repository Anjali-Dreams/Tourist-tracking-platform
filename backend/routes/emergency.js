const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @desc    Trigger Smart SOS alert
// @route   POST /api/emergency/trigger
// @access  Private
router.post('/trigger', protect, async (req, res) => {
    const { location, incidentType, isSilent } = req.body;
    const { latitude, longitude } = location;

    try {
        // AI Incident Classification (Mocked)
        // In a real scenario, this would call an AI service to validate/enrich the classification
        let severity = 'High';
        let destination = 'Local Emergency Services';

        if (incidentType === 'Medical') {
            severity = 'Critical';
            destination = 'Nearby Hospital';
        } else if (incidentType === 'Harassment') {
            severity = 'High';
            destination = 'Local Police';
        } else if (incidentType === 'Lost Passport') {
            severity = 'Medium';
            destination = 'Nearest Embassy';
        } else if (incidentType === 'Natural Disaster') {
            severity = 'Critical';
            destination = 'Disaster Relief Unit';
        }

        const emergency = await Emergency.create({
            userId: req.user._id,
            location: {
                coordinates: [longitude, latitude],
            },
            incidentType,
            severity,
            isSilent,
            autoRouting: {
                destination,
                contactInfo: 'Alerted automatically via Intelligence Layer',
            },
        });

        const populatedEmergency = await Emergency.findById(emergency._id).populate(
            'userId',
            'username email contactInfo medicalData trustedContacts'
        );

        // Auto Language Translation (Mocked)
        const translatedInstruction = `HELP IS ON THE WAY. ${incidentType} reported. Status: DISPATCHED. Priority: ${severity}.`;

        const responseData = {
            ...populatedEmergency._doc,
            translatedInstruction,
        };

        const io = req.app.get('io');
        io.emit('emergency-new', responseData);

        res.status(201).json(responseData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Broadcast Predictive Alert (Weather/Protest)
// @route   POST /api/emergency/predictive-alert
// @access  Private/Admin
router.post('/predictive-alert', protect, async (req, res) => {
    const { type, message, severity } = req.body;

    try {
        const predictiveAlert = {
            type,
            message,
            severity,
            timestamp: Date.now(),
        };

        const io = req.app.get('io');
        io.emit('predictive-alert', predictiveAlert);

        res.status(201).json(predictiveAlert);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get user's medical/emergency profile
// @route   GET /api/emergency/profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('medicalData trustedContacts');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

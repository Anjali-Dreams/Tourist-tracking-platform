const express = require('express');
const router = express.Router();
const User = require('../models/User');
const IncidentReport = require('../models/IncidentReport');
const { protect, admin } = require('../middleware/auth');

// @desc    Get all verified helpers
// @route   GET /api/trust/helpers
// @access  Private
router.get('/helpers', protect, async (req, res) => {
    try {
        const helpers = await User.find({ isVerifiedHelper: true })
            .select('username email contactInfo verificationType badgeType helperMetadata');
        res.json(helpers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Report an incident
// @route   POST /api/trust/report-incident
// @access  Private
router.post('/report-incident', protect, async (req, res) => {
    const { location, type, description, severity } = req.body;
    const { latitude, longitude } = location;

    try {
        const report = await IncidentReport.create({
            userId: req.user._id,
            location: {
                coordinates: [longitude, latitude],
            },
            type,
            description,
            severity,
        });

        res.status(201).json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get moderated incidents for heatmap
// @route   GET /api/trust/incidents/heatmap
// @access  Private
router.get('/incidents/heatmap', protect, async (req, res) => {
    try {
        const incidents = await IncidentReport.find({ isModerated: true })
            .select('location type severity reportedAt');
        res.json(incidents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Moderate an incident (Admin only)
// @route   PUT /api/trust/incidents/moderate/:id
// @access  Private/Admin
router.put('/incidents/moderate/:id', protect, admin, async (req, res) => {
    try {
        const report = await IncidentReport.findById(req.params.id);
        if (report) {
            report.isModerated = true;
            const updatedReport = await report.save();
            res.json(updatedReport);
        } else {
            res.status(404).json({ message: 'Report not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

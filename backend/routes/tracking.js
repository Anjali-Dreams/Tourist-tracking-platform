const express = require('express');
const router = express.Router();
const Location = require('../models/Location');
const SafeZone = require('../models/SafeZone');
const Alert = require('../models/Alert');
const { protect, admin } = require('../middleware/auth');

// Helper to calculate distance (Haversine formula)
const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
    var R = 6371; // Radius of the earth in km
    var dLat = deg2rad(lat2 - lat1);  // deg2rad below
    var dLon = deg2rad(lon2 - lon1);
    var a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
        ;
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c; // Distance in km
    return d * 1000; // Return in meters
}

const deg2rad = (deg) => {
    return deg * (Math.PI / 180)
}

// @desc    Update user location
// @route   POST /api/tracking/update-location
// @access  Private
router.post('/update-location', protect, async (req, res) => {
    const { coordinates } = req.body;

    const { latitude, longitude } = coordinates;

    try {
        const location = await Location.create({
            userId: req.user._id,
            coordinates: {
                type: 'Point',
                coordinates: [longitude, latitude],
            },
            timestamp: Date.now(),
        });

        const io = req.app.get('io');
        io.emit('location-update', {
            userId: req.user._id,
            username: req.user.username,
            email: req.user.email,
            contactInfo: req.user.contactInfo,
            location: { latitude, longitude },
            timestamp: location.timestamp,
            role: req.user.role // Add role if available for better frontend handling
        });

        // --- SAFE ZONE LOGIC ---
        // Fetch active safe zones
        const safeZones = await SafeZone.find();
        
        let isSafe = true;
        let violatedZone = null;

        if (safeZones.length > 0) {
            // Assume user is unsafe if outside ALL safe zones (or you could say they must be inside at least one)
            // Or, more strictly: if they are being tracked against a specific zone. 
            // For general tracking, let's assume if there are ANY safe zones, the tourist must be inside at least ONE of them.
            isSafe = false; 
            
            for (let zone of safeZones) {
                const zoneLat = zone.coordinates.coordinates[1];
                const zoneLon = zone.coordinates.coordinates[0];
                const distanceMeters = getDistanceFromLatLonInKm(latitude, longitude, zoneLat, zoneLon);
                
                if (distanceMeters <= zone.radius) {
                    isSafe = true; // Found a zone they are inside
                    break; 
                }
            }

            if (!isSafe && req.user.role === 'tourist') {
                // Tourist is outside all designated safe zones
                 io.emit('safe-zone-alert', {
                    userId: req.user._id,
                    username: req.user.username,
                    message: `Alert: ${req.user.username} has stepped outside designated safe zones!`,
                    location: { latitude, longitude },
                    timestamp: new Date()
                });
                
                // Optional: Save to Alert collection
                await Alert.create({
                    userId: req.user._id,
                    type: 'Safety',
                    message: `${req.user.username} exited safe zones.`,
                    location: {
                        type: 'Point',
                        coordinates: [longitude, latitude]
                    }
                });
            }
        }
        // -------------------------

        res.status(201).json(location);
    } catch (error) {
        console.error("Error in update-location:", error);
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all Safe Zones
// @route   GET /api/tracking/safezones
// @access  Private
router.get('/safezones', protect, async (req, res) => {
    try {
        const safeZones = await SafeZone.find();
        res.json(safeZones);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a Safe Zone
// @route   POST /api/tracking/safezones
// @access  Private/Admin/Guide
router.post('/safezones', protect, async (req, res) => {
    const { name, coordinates, radius } = req.body;
    try {
        // Ensure user is admin or guide
        if (req.user.role !== 'admin' && req.user.role !== 'guide') {
             return res.status(403).json({ message: 'Not authorized to create safe zones' });
        }

        const safeZone = await SafeZone.create({
            name,
            coordinates: {
                type: 'Point',
                coordinates: coordinates // [longitude, latitude]
            },
            radius,
            createdBy: req.user._id
        });
        res.status(201).json(safeZone);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete a Safe Zone
// @route   DELETE /api/tracking/safezones/:id
// @access  Private/Admin/Guide
router.delete('/safezones/:id', protect, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'guide') {
             return res.status(403).json({ message: 'Not authorized to delete safe zones' });
        }
        
        const zone = await SafeZone.findById(req.params.id);
        if (!zone) {
             return res.status(404).json({ message: 'Safe zone not found' });
        }

        // Use deleteOne() instead of remove() as remove is deprecated
        await SafeZone.deleteOne({ _id: req.params.id });
        res.json({ message: 'Safe zone removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get location history for a user
// @route   GET /api/tracking/history/:userId
// @access  Private/Admin
router.get('/history/:userId', protect, admin, async (req, res) => {
    try {
        const history = await Location.find({ userId: req.params.userId }).sort({
            timestamp: -1,
        });
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

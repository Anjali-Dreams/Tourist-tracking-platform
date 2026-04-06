const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { protect } = require('../middleware/auth');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
    const { username, email, password, role, contactInfo, guideProfile } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const userData = {
            username,
            email,
            password,
            role: role || 'tourist',
            contactInfo,
        };

        // Add guide profile if registering as guide
        if (role === 'guide' && guideProfile) {
            userData.guideProfile = {
                bio: guideProfile.bio || '',
                cost: guideProfile.cost || 0,
                costUnit: guideProfile.costUnit || 'per day',
                languages: guideProfile.languages || [],
                specializations: guideProfile.specializations || [],
                locationName: guideProfile.locationName || '',
                locationCoordinates: guideProfile.locationCoordinates || { lat: 0, lng: 0 },
                contactNumber: guideProfile.contactNumber || contactInfo || '',
                isAvailable: true,
                averageRating: 0,
                totalReviews: 0,
            };
        }

        const user = await User.create(userData);

        if (user) {
            const token = generateToken(user._id);

            // Set HTTP-only cookie
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
            });

            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                contactInfo: user.contactInfo,
                guideProfile: user.guideProfile,
                token,
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            const token = generateToken(user._id);

            // Set HTTP-only cookie
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
            });

            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                contactInfo: user.contactInfo,
                guideProfile: user.guideProfile,
                token,
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get current user (auto-login from cookie)
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (user) {
            // Generate a fresh token for the frontend
            const token = generateToken(user._id);
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                contactInfo: user.contactInfo,
                guideProfile: user.guideProfile,
                token,
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Logout user (clear cookie)
// @route   POST /api/auth/logout
// @access  Public
router.post('/logout', (req, res) => {
    res.cookie('token', '', {
        httpOnly: true,
        expires: new Date(0),
    });
    res.json({ message: 'Logged out successfully' });
});

module.exports = router;

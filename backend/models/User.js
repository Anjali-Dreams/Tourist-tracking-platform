const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['tourist', 'admin', 'guide'],
        default: 'tourist',
    },
    contactInfo: {
        type: String,
        default: '',
    },
    medicalData: {
        bloodType: { type: String, default: '' },
        allergies: { type: [String], default: [] },
        medications: { type: [String], default: [] },
        chronicConditions: { type: [String], default: [] },
    },
    trustedContacts: [
        {
            name: { type: String, required: true },
            relation: { type: String, required: true },
            phone: { type: String, required: true },
            email: { type: String },
        }
    ],
    isVerifiedHelper: {
        type: Boolean,
        default: false,
    },
    verificationType: {
        type: String,
        default: '',
    },
    badgeType: {
        type: String,
        default: 'None',
    },
    helperMetadata: {
        address: { type: String },
        languages: { type: [String], default: [] },
        workingHours: { type: String },
    },
    // Guide-specific profile fields
    guideProfile: {
        bio: { type: String, default: '' },
        cost: { type: Number, default: 0 },
        costUnit: { type: String, default: 'per day' },
        languages: { type: [String], default: [] },
        specializations: { type: [String], default: [] },
        locationName: { type: String, default: '' },
        locationCoordinates: {
            lat: { type: Number, default: 0 },
            lng: { type: Number, default: 0 },
        },
        availableFrom: { type: Date },
        availableTo: { type: Date },
        contactNumber: { type: String, default: '' },
        isAvailable: { type: Boolean, default: true },
        averageRating: { type: Number, default: 0 },
        totalReviews: { type: Number, default: 0 },
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);

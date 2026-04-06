const mongoose = require('mongoose');

const GuidePostSchema = new mongoose.Schema({
    guideId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
    },
    locationName: {
        type: String,
        required: true,
    },
    locationCoordinates: {
        lat: { type: Number, default: 0 },
        lng: { type: Number, default: 0 },
    },
    cost: {
        type: Number,
        required: true,
    },
    costUnit: {
        type: String,
        default: 'per day',
    },
    duration: {
        type: String,
        default: '',
    },
    languages: {
        type: [String],
        default: [],
    },
    specializations: {
        type: [String],
        default: [],
    },
    contactNumber: {
        type: String,
        default: '',
    },
    email: {
        type: String,
        default: '',
    },
    guideName: {
        type: String,
        default: '',
    },
    images: {
        type: [String],
        default: [],
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('GuidePost', GuidePostSchema);

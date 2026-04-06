const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    touristId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    guideId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    guidePostId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'GuidePost',
        required: true,
    },
    touristName: {
        type: String,
        required: true,
    },
    touristEmail: {
        type: String,
        required: true,
    },
    guideName: {
        type: String,
        required: true,
    },
    guideEmail: {
        type: String,
        required: true,
    },
    guideContact: {
        type: String,
        default: '',
    },
    locationName: {
        type: String,
        required: true,
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true,
    },
    totalCost: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed'],
        default: 'pending',
    },
    message: {
        type: String,
        default: '',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Booking', BookingSchema);

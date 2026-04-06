const mongoose = require('mongoose');

const PointSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
    },
    coordinates: {
        type: [Number],
        required: true,
    },
}, { _id: false });

const AlertSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    location: {
        type: PointSchema,
        required: true,
    },
    type: {
        type: String,
        enum: ['Medical', 'Police', 'Fire', 'Other'],
        default: 'Other',
    },
    status: {
        type: String,
        enum: ['active', 'resolved'],
        default: 'active',
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    resolvedAt: {
        type: Date,
    },
});

AlertSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Alert', AlertSchema);

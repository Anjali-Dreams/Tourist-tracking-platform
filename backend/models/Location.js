const mongoose = require('mongoose');

const PointSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Point'],
        required: true,
    },
    coordinates: {
        type: [Number],
        required: true,
    },
}, { _id: false });

const LocationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    coordinates: {
        type: PointSchema,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

LocationSchema.index({ coordinates: '2dsphere' });
LocationSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('Location', LocationSchema);

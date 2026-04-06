const mongoose = require('mongoose');

const SafeZoneSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },

    // GeoJSON format
    coordinates: {
        type: {
            type: String,
            enum: ['Point'],
            required: true,
            default: 'Point',
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true,
        },
    },

    radius: {
        type: Number, // ✅ FIXED
        required: true,
        default: 1000, // meters
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// ✅ Correct geospatial index
SafeZoneSchema.index({ coordinates: '2dsphere' });

module.exports = mongoose.model('SafeZone', SafeZoneSchema);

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

const EmergencySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    location: {
        type: PointSchema,
        required: true,
    },
    incidentType: {
        type: String,
        enum: ['Accident', 'Medical', 'Harassment', 'Lost Passport', 'Natural Disaster', 'Other'],
        required: true,
    },
    severity: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'High',
    },
    isSilent: {
        type: Boolean,
        default: false,
    },
    autoRouting: {
        destination: { type: String }, // 'Local Services', 'Embassy', 'Trusted Contacts'
        contactInfo: { type: String },
    },
    status: {
        type: String,
        enum: ['Active', 'Dispatched', 'Resolved'],
        default: 'Active',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

EmergencySchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Emergency', EmergencySchema);

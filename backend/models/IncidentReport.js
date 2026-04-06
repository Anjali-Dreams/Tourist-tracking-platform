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

const IncidentReportSchema = new mongoose.Schema({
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
        enum: ['Theft', 'Harassment', 'Scam', 'Unsafe Area', 'Accident', 'Other'],
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    severity: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium',
    },
    isModerated: {
        type: Boolean,
        default: false, // Requires admin approval for heatmap
    },
    reportedAt: {
        type: Date,
        default: Date.now,
    },
});

IncidentReportSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('IncidentReport', IncidentReportSchema);

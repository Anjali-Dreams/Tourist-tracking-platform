const mongoose = require('mongoose');

const ResponseTemplateSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    message: {
        type: String,
        required: true, // e.g., "Take care, help is on the way."
    },
    helpOnTheWay: {
        type: String, // e.g., "Ambulance", "Police"
        default: '',
    },
    availableFacilities: {
        type: [String], // e.g., ["First Aid Kit", "Stretcher"]
        default: [],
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

module.exports = mongoose.model('ResponseTemplate', ResponseTemplateSchema);
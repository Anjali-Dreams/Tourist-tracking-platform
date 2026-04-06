const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    conversationId: {
        type: String, // Typically the tourist's userId, as chat is 1-on-1 between tourist and admin
        required: true,
        index: true,
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    senderRole: {
        type: String,
        enum: ['tourist', 'admin'],
        required: true,
    },
    senderName: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    messageType: {
        type: String,
        enum: ['text', 'emergency_response'],
        default: 'text',
    },
    emergencyDetails: {
        helpOnTheWay: {
            type: String,
        },
        availableFacilities: {
            type: [String],
        },
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Message', MessageSchema);

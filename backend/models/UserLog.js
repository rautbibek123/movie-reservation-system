const mongoose = require('mongoose');

const userLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        enum: [
            'login',
            'logout',
            'register',
            'email_verify',
            'otp_resend',
            'password_change',
            'profile_update',
            'booking_create',
            'booking_cancel',
            'failed_login'
        ],
        required: true
    },
    ipAddress: {
        type: String
    },
    userAgent: {
        type: String
    },
    details: {
        type: mongoose.Schema.Types.Mixed
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for efficient queries
userLogSchema.index({ user: 1, timestamp: -1 });
userLogSchema.index({ action: 1, timestamp: -1 });
userLogSchema.index({ timestamp: -1 });

module.exports = mongoose.model('UserLog', userLogSchema);

const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
    showtime: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Showtime',
        required: true
    },
    row: {
        type: String,
        required: true
    },
    number: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        enum: ['regular', 'premium', 'recliner'],
        default: 'regular'
    },
    price: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['available', 'booked', 'locked'],
        default: 'available'
    },
    lockedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    lockedUntil: Date,
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking'
    }
}, {
    timestamps: true
});

// Compound index for efficient seat queries
seatSchema.index({ showtime: 1, row: 1, number: 1 }, { unique: true });
seatSchema.index({ showtime: 1, status: 1 });

// Automatically unlock expired seats
seatSchema.methods.checkAndUnlock = function () {
    if (this.status === 'locked' && this.lockedUntil && new Date() > this.lockedUntil) {
        this.status = 'available';
        this.lockedBy = null;
        this.lockedUntil = null;
        return true;
    }
    return false;
};

module.exports = mongoose.model('Seat', seatSchema);

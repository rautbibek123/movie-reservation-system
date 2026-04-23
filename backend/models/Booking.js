const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    bookingId: {
        type: String,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    showtime: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Showtime',
        required: true
    },
    movie: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie',
        required: true
    },
    theater: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Theater',
        required: true
    },
    seats: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Seat'
    }],
    seatDetails: [{
        row: String,
        number: Number,
        category: String,
        price: Number
    }],
    foodItems: [{
        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'FoodItem'
        },
        name: String,
        quantity: Number,
        price: Number
    }],
    pricing: {
        subtotal: { type: Number, required: true },
        convenienceFee: { type: Number, default: 0 },
        taxes: { type: Number, default: 0 },
        discount: { type: Number, default: 0 },
        total: { type: Number, required: true }
    },
    payment: {
        method: {
            type: String,
            enum: ['mock', 'khalti', 'esewa', 'card', 'upi', 'netbanking', 'wallet'],
            default: 'mock'
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'refunded'],
            default: 'pending'
        },
        transactionId: String,
        paidAt: Date
    },
    paymentGateway: {
        type: String,
        enum: ['mock', 'khalti', 'esewa'],
        default: 'mock'
    },
    paymentVerified: {
        type: Boolean,
        default: false
    },
    qrCode: String,
    status: {
        type: String,
        enum: ['confirmed', 'cancelled', 'completed'],
        default: 'confirmed'
    },
    cancellation: {
        cancelledAt: Date,
        refundAmount: Number,
        refundStatus: {
            type: String,
            enum: ['pending', 'processed', 'failed']
        }
    }
}, {
    timestamps: true
});

// Generate unique booking ID
bookingSchema.pre('save', async function (next) {
    if (!this.bookingId) {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 7);
        this.bookingId = `CB${timestamp}${random}`.toUpperCase();
    }
    next();
});

module.exports = mongoose.model('Booking', bookingSchema);

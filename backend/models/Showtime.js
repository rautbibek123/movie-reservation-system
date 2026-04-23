const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema({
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
    screen: {
        screenId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },
        screenName: String,
        screenNumber: Number
    },
    date: {
        type: Date,
        required: true
    },
    startTime: {
        type: String, // Format: "HH:MM" (24-hour)
        required: true
    },
    endTime: {
        type: String,
        required: true
    },
    format: {
        type: String,
        enum: ['2D', '3D', 'IMAX', '4DX', 'Dolby Atmos'],
        required: true
    },
    language: {
        type: String,
        required: true
    },
    pricing: {
        regular: { type: Number, default: 150 },
        premium: { type: Number, default: 200 },
        recliner: { type: Number, default: 300 }
    },
    availableSeats: {
        type: Number,
        required: true
    },
    totalSeats: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'cancelled', 'completed'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Index for efficient queries
showtimeSchema.index({ movie: 1, theater: 1, date: 1 });
showtimeSchema.index({ date: 1, startTime: 1 });

module.exports = mongoose.model('Showtime', showtimeSchema);

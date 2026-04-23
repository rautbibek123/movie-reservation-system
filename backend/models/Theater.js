const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    screenNumber: {
        type: Number,
        required: true
    },
    capacity: {
        type: Number,
        required: true
    },
    screenType: {
        type: String,
        enum: ['Standard', 'IMAX', '4DX', 'Dolby Atmos', '2D', '3D'],
        default: '2D'
    },
    seatLayout: {
        rows: Number,
        columns: Number,
        categories: [{
            name: String, // Regular, Premium, Recliner
            rows: [String], // ['A', 'B', 'C']
            price: Number
        }]
    }
});

const theaterSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        street: String,
        city: { type: String, required: true },
        state: String,
        zipCode: String,
        country: { type: String, default: 'India' }
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true
        }
    },
    phone: String,
    email: String,
    amenities: {
        parking: { type: Boolean, default: false },
        foodCourt: { type: Boolean, default: false },
        wheelchairAccess: { type: Boolean, default: false },
        reclinerSeats: { type: Boolean, default: false }
    },
    screens: [screenSchema],
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Geospatial index for location-based queries
theaterSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Theater', theaterSchema);

const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    description: String,
    discountType: {
        type: String,
        enum: ['percentage', 'fixed'],
        required: true
    },
    discountValue: {
        type: Number,
        required: true
    },
    minAmount: {
        type: Number,
        default: 0
    },
    maxDiscount: Number,
    validFrom: {
        type: Date,
        required: true
    },
    validUntil: {
        type: Date,
        required: true
    },
    usageLimit: {
        type: Number,
        default: null // null means unlimited
    },
    usedCount: {
        type: Number,
        default: 0
    },
    applicableOn: [{
        type: String,
        enum: ['tickets', 'food', 'all']
    }],
    status: {
        type: String,
        enum: ['active', 'expired', 'disabled'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Check if coupon is valid
couponSchema.methods.isValid = function () {
    const now = new Date();
    return (
        this.status === 'active' &&
        now >= this.validFrom &&
        now <= this.validUntil &&
        (this.usageLimit === null || this.usedCount < this.usageLimit)
    );
};

module.exports = mongoose.model('Coupon', couponSchema);

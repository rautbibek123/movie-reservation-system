const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: String,
    category: {
        type: String,
        enum: ['popcorn', 'drinks', 'snacks', 'combo'],
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    isCombo: {
        type: Boolean,
        default: false
    },
    comboItems: [{
        name: String,
        quantity: Number
    }],
    imageUrl: String,
    isAvailable: {
        type: Boolean,
        default: true
    },
    theaters: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Theater'
    }],
    dietary: {
        vegetarian: { type: Boolean, default: false },
        vegan: { type: Boolean, default: false },
        glutenFree: { type: Boolean, default: false }
    },
    allergens: [String]
}, {
    timestamps: true
});

module.exports = mongoose.model('FoodItem', foodItemSchema);

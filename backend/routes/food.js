const express = require('express');
const router = express.Router();
const FoodItem = require('../models/FoodItem');
const { verifyToken, isAdmin } = require('../middleware/auth');

// @route   GET /api/food
// @desc    Get all food items
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, theater } = req.query;

        let query = { isAvailable: true };
        if (category) query.category = category;
        if (theater) query.theaters = theater;

        const foodItems = await FoodItem.find(query);

        res.json({ foodItems });
    } catch (error) {
        console.error('Get food items error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/food/:id
// @desc    Get food item by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const foodItem = await FoodItem.findById(req.params.id);

        if (!foodItem) {
            return res.status(404).json({ message: 'Food item not found' });
        }

        res.json({ foodItem });
    } catch (error) {
        console.error('Get food item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/food
// @desc    Add food item (Admin only)
// @access  Private/Admin
router.post('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const foodItem = new FoodItem(req.body);
        await foodItem.save();

        res.status(201).json({
            message: 'Food item added successfully',
            foodItem
        });
    } catch (error) {
        console.error('Add food item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/food/:id
// @desc    Update food item (Admin only)
// @access  Private/Admin
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const foodItem = await FoodItem.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!foodItem) {
            return res.status(404).json({ message: 'Food item not found' });
        }

        res.json({
            message: 'Food item updated successfully',
            foodItem
        });
    } catch (error) {
        console.error('Update food item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/food/:id
// @desc    Delete food item (Admin only)
// @access  Private/Admin
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const foodItem = await FoodItem.findByIdAndDelete(req.params.id);

        if (!foodItem) {
            return res.status(404).json({ message: 'Food item not found' });
        }

        res.json({ message: 'Food item deleted successfully' });
    } catch (error) {
        console.error('Delete food item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

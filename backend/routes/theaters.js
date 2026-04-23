const express = require('express');
const router = express.Router();
const Theater = require('../models/Theater');
const { verifyToken, isAdmin } = require('../middleware/auth');

// @route   GET /api/theaters
// @desc    Get all theaters
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { city } = req.query;

        let query = { status: 'active' };
        if (city) query['address.city'] = new RegExp(city, 'i');

        const theaters = await Theater.find(query);

        res.json({ theaters });
    } catch (error) {
        console.error('Get theaters error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/theaters/nearby
// @desc    Get theaters near location
// @access  Public
router.get('/nearby', async (req, res) => {
    try {
        const { longitude, latitude, maxDistance = 10000 } = req.query;

        if (!longitude || !latitude) {
            return res.status(400).json({ message: 'Longitude and latitude are required' });
        }

        const theaters = await Theater.find({
            location: {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(longitude), parseFloat(latitude)]
                    },
                    $maxDistance: parseInt(maxDistance)
                }
            },
            status: 'active'
        });

        res.json({ theaters });
    } catch (error) {
        console.error('Get nearby theaters error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/theaters/:id
// @desc    Get theater by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const theater = await Theater.findById(req.params.id);

        if (!theater) {
            return res.status(404).json({ message: 'Theater not found' });
        }

        res.json({ theater });
    } catch (error) {
        console.error('Get theater error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/theaters
// @desc    Add new theater (Admin only)
// @access  Private/Admin
router.post('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const theater = new Theater(req.body);
        await theater.save();

        res.status(201).json({
            message: 'Theater added successfully',
            theater
        });
    } catch (error) {
        console.error('Add theater error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/theaters/:id
// @desc    Update theater (Admin only)
// @access  Private/Admin
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const theater = await Theater.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!theater) {
            return res.status(404).json({ message: 'Theater not found' });
        }

        res.json({
            message: 'Theater updated successfully',
            theater
        });
    } catch (error) {
        console.error('Update theater error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/theaters/:id
// @desc    Delete theater (Admin only)
// @access  Private/Admin
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const theater = await Theater.findByIdAndDelete(req.params.id);

        if (!theater) {
            return res.status(404).json({ message: 'Theater not found' });
        }

        res.json({ message: 'Theater deleted successfully' });
    } catch (error) {
        console.error('Delete theater error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

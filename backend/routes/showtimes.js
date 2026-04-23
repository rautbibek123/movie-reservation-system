const express = require('express');
const router = express.Router();
const Showtime = require('../models/Showtime');
const Seat = require('../models/Seat');
const Theater = require('../models/Theater');
const { verifyToken, isAdmin } = require('../middleware/auth');

// @route   GET /api/showtimes
// @desc    Get showtimes with filters
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { movie, theater, date, format, language } = req.query;

        let query = { status: 'active' };

        if (movie) query.movie = movie;
        if (theater) query.theater = theater;
        if (date) {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            query.date = { $gte: startDate, $lte: endDate };
        }
        if (format) query.format = format;
        if (language) query.language = language;

        const showtimes = await Showtime.find(query)
            .populate('movie', 'title posterUrl duration certification rating')
            .populate('theater', 'name address')
            .sort({ date: 1, startTime: 1 });

        res.json({ showtimes });
    } catch (error) {
        console.error('Get showtimes error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/showtimes/:id
// @desc    Get showtime by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const showtime = await Showtime.findById(req.params.id)
            .populate('movie')
            .populate('theater');

        if (!showtime) {
            return res.status(404).json({ message: 'Showtime not found' });
        }

        res.json({ showtime });
    } catch (error) {
        console.error('Get showtime error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/showtimes
// @desc    Create new showtime (Admin only)
// @access  Private/Admin
router.post('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const { theater: theaterId, screen } = req.body;

        // Get theater to find screen details
        const theater = await Theater.findById(theaterId);
        if (!theater) {
            return res.status(404).json({ message: 'Theater not found' });
        }

        const screenData = theater.screens.id(screen.screenId);
        if (!screenData) {
            return res.status(404).json({ message: 'Screen not found' });
        }

        // Create showtime
        const showtime = new Showtime({
            ...req.body,
            totalSeats: screenData.capacity,
            availableSeats: screenData.capacity
        });

        await showtime.save();

        // Create seats for this showtime
        const seats = [];
        const categories = screenData.seatLayout.categories;

        for (const category of categories) {
            for (const row of category.rows) {
                for (let num = 1; num <= screenData.seatLayout.columns; num++) {
                    seats.push({
                        showtime: showtime._id,
                        row,
                        number: num,
                        category: category.name.toLowerCase(),
                        price: showtime.pricing[category.name.toLowerCase()] || category.price,
                        status: 'available'
                    });
                }
            }
        }

        await Seat.insertMany(seats);

        res.status(201).json({
            message: 'Showtime created successfully',
            showtime
        });
    } catch (error) {
        console.error('Create showtime error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/showtimes/:id
// @desc    Update showtime (Admin only)
// @access  Private/Admin
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const showtime = await Showtime.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!showtime) {
            return res.status(404).json({ message: 'Showtime not found' });
        }

        res.json({
            message: 'Showtime updated successfully',
            showtime
        });
    } catch (error) {
        console.error('Update showtime error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/showtimes/:id
// @desc    Cancel showtime (Admin only)
// @access  Private/Admin
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const showtime = await Showtime.findByIdAndUpdate(
            req.params.id,
            { status: 'cancelled' },
            { new: true }
        );

        if (!showtime) {
            return res.status(404).json({ message: 'Showtime not found' });
        }

        res.json({ message: 'Showtime cancelled successfully' });
    } catch (error) {
        console.error('Cancel showtime error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

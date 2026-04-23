const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');
const Showtime = require('../models/Showtime');
const { verifyToken, isAdmin } = require('../middleware/auth');

// @route   GET /api/movies
// @desc    Get all movies with filters
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { genre, language, format, status, search } = req.query;

        let query = {};

        if (genre) query.genre = genre;
        if (language) query.language = language;
        if (format) query.format = format;

        // Filter by status based on showtime availability
        if (status === 'nowShowing') {
            // Find movies with active showtimes in the future or today
            const activeShowtimes = await Showtime.distinct('movie', {
                date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
                status: 'active'
            });
            query._id = { $in: activeShowtimes };
        } else if (status === 'comingSoon') {
            // Find movies WITHOUT active showtimes
            const activeShowtimes = await Showtime.distinct('movie', {
                date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
                status: 'active'
            });
            query._id = { $nin: activeShowtimes };
            // Optional: Exclude archived movies if you have an 'archived' status in DB
            query.status = { $ne: 'archived' };
        } else if (status) {
            // Fallback for other statuses if any
            query.status = status;
        }

        if (search) {
            query.$text = { $search: search };
        }

        const movies = await Movie.find(query).sort({ releaseDate: -1 });

        res.json({ movies });
    } catch (error) {
        console.error('Get movies error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/movies/:id
// @desc    Get movie by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);

        if (!movie) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        res.json({ movie });
    } catch (error) {
        console.error('Get movie error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/movies
// @desc    Add new movie (Admin only)
// @access  Private/Admin
router.post('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const movie = new Movie(req.body);
        await movie.save();

        res.status(201).json({
            message: 'Movie added successfully',
            movie
        });
    } catch (error) {
        console.error('Add movie error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/movies/:id
// @desc    Update movie (Admin only)
// @access  Private/Admin
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const movie = await Movie.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!movie) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        res.json({
            message: 'Movie updated successfully',
            movie
        });
    } catch (error) {
        console.error('Update movie error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/movies/:id
// @desc    Delete movie (Admin only)
// @access  Private/Admin
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const movie = await Movie.findByIdAndDelete(req.params.id);

        if (!movie) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        res.json({ message: 'Movie deleted successfully' });
    } catch (error) {
        console.error('Delete movie error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

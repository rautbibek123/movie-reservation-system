const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const Movie = require('../models/Movie');
const Theater = require('../models/Theater');
const Showtime = require('../models/Showtime');
const Coupon = require('../models/Coupon');
const FoodItem = require('../models/FoodItem');
const { verifyToken, isAdmin } = require('../middleware/auth');

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private/Admin
// ====================
// ADMIN CRUD ENDPOINTS
// ====================

// Movies CRUD
router.post('/movies', verifyToken, isAdmin, async (req, res) => {
    try {
        const movie = new Movie(req.body);
        await movie.save();
        res.status(201).json({ message: 'Movie created', movie });
    } catch (error) {
        console.error('Create movie error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/movies/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!movie) return res.status(404).json({ message: 'Movie not found' });
        res.json({ message: 'Movie updated', movie });
    } catch (error) {
        console.error('Update movie error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/movies/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const movie = await Movie.findByIdAndDelete(req.params.id);
        if (!movie) return res.status(404).json({ message: 'Movie not found' });
        res.json({ message: 'Movie deleted' });
    } catch (error) {
        console.error('Delete movie error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Theaters CRUD
router.post('/theaters', verifyToken, isAdmin, async (req, res) => {
    try {
        const theater = new Theater(req.body);
        await theater.save();
        res.status(201).json({ message: 'Theater created', theater });
    } catch (error) {
        console.error('Create theater error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/theaters/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const theater = await Theater.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!theater) return res.status(404).json({ message: 'Theater not found' });
        res.json({ message: 'Theater updated', theater });
    } catch (error) {
        console.error('Update theater error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/theaters/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const theater = await Theater.findByIdAndDelete(req.params.id);
        if (!theater) return res.status(404).json({ message: 'Theater not found' });
        res.json({ message: 'Theater deleted' });
    } catch (error) {
        console.error('Delete theater error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Showtimes CRUD
const Seat = require('../models/Seat');

// ... (existing imports)

// Showtimes CRUD
router.post('/showtimes', verifyToken, isAdmin, async (req, res) => {
    try {
        const showtime = new Showtime(req.body);
        await showtime.save();

        // Fetch theater to get screen details
        const theater = await Theater.findById(showtime.theater);
        const screen = theater.screens.id(showtime.screen.screenId);

        if (screen) {
            const seats = [];
            const rows = Math.ceil(screen.capacity / 10); // Default 10 seats per row
            const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

            for (let i = 0; i < rows; i++) {
                const rowLabel = rowLabels[i] || `R${i + 1}`;
                const isPremium = i >= rows - 2; // Last 2 rows are premium
                const category = isPremium ? 'premium' : 'regular';
                const price = showtime.pricing[category] || showtime.pricing.regular;

                for (let j = 1; j <= 10; j++) {
                    if (seats.length >= screen.capacity) break;

                    seats.push({
                        showtime: showtime._id,
                        row: rowLabel,
                        number: j,
                        category,
                        price,
                        status: 'available'
                    });
                }
            }

            await Seat.insertMany(seats);
        }

        res.status(201).json({ message: 'Showtime created', showtime });
    } catch (error) {
        console.error('Create showtime error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/showtimes/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const showtime = await Showtime.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!showtime) return res.status(404).json({ message: 'Showtime not found' });
        res.json({ message: 'Showtime updated', showtime });
    } catch (error) {
        console.error('Update showtime error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/showtimes/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const showtime = await Showtime.findByIdAndDelete(req.params.id);
        if (!showtime) return res.status(404).json({ message: 'Showtime not found' });
        res.json({ message: 'Showtime deleted' });
    } catch (error) {
        console.error('Delete showtime error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Coupons CRUD
router.post('/coupons', verifyToken, isAdmin, async (req, res) => {
    try {
        const coupon = new Coupon(req.body);
        await coupon.save();
        res.status(201).json({ message: 'Coupon created', coupon });
    } catch (error) {
        console.error('Create coupon error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/coupons/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
        res.json({ message: 'Coupon updated', coupon });
    } catch (error) {
        console.error('Update coupon error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/coupons/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndDelete(req.params.id);
        if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
        res.json({ message: 'Coupon deleted' });
    } catch (error) {
        console.error('Delete coupon error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Food Items CRUD
router.post('/food', verifyToken, isAdmin, async (req, res) => {
    try {
        const food = new FoodItem(req.body);
        await food.save();
        res.status(201).json({ message: 'Food item created', food });
    } catch (error) {
        console.error('Create food item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/food/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const food = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!food) return res.status(404).json({ message: 'Food item not found' });
        res.json({ message: 'Food item updated', food });
    } catch (error) {
        console.error('Update food item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/food/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const food = await FoodItem.findByIdAndDelete(req.params.id);
        if (!food) return res.status(404).json({ message: 'Food item not found' });
        res.json({ message: 'Food item deleted' });
    } catch (error) {
        console.error('Delete food item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update booking status
router.put('/bookings/:id/status', verifyToken, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        res.json({ message: 'Booking status updated', booking });
    } catch (error) {
        console.error('Update booking status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Activate / deactivate user
router.put('/users/:id/active', verifyToken, isAdmin, async (req, res) => {
    try {
        const { isActive } = req.body;
        const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true, select: '-password' });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User activation updated', user });
    } catch (error) {
        console.error('Update user activation error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/dashboard', verifyToken, isAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'user' });
        const totalBookings = await Booking.countDocuments();
        const totalMovies = await Movie.countDocuments();
        const totalTheaters = await Theater.countDocuments();

        // Calculate total revenue
        const revenueAgg = await Booking.aggregate([
            { $match: { 'payment.status': 'completed' } },
            { $group: { _id: null, total: { $sum: '$pricing.total' } } }
        ]);
        const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

        res.json({
            stats: {
                users: totalUsers,
                bookings: totalBookings,
                movies: totalMovies,
                theaters: totalTheaters,
                revenue: totalRevenue
            }
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/admin/bookings
// @desc    Get all bookings with filters
// @access  Private/Admin
router.get('/bookings', verifyToken, isAdmin, async (req, res) => {
    try {
        const { status, movie, theater, startDate, endDate } = req.query;

        let query = {};
        if (status) query.status = status;
        if (movie) query.movie = movie;
        if (theater) query.theater = theater;

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const bookings = await Booking.find(query)
            .populate('user', 'name email')
            .populate('movie', 'title')
            .populate('theater', 'name')
            .populate('showtime', 'date startTime')
            .sort({ createdAt: -1 });

        res.json({ bookings });
    } catch (error) {
        console.error('Get admin bookings error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/admin/revenue
// @desc    Get revenue reports
// @access  Private/Admin
router.get('/revenue', verifyToken, isAdmin, async (req, res) => {
    try {
        const { period = 'month' } = req.query;

        let groupBy;
        if (period === 'day') {
            groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
        } else if (period === 'month') {
            groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
        } else {
            groupBy = { $dateToString: { format: '%Y', date: '$createdAt' } };
        }

        const revenue = await Booking.aggregate([
            { $match: { 'payment.status': 'completed' } },
            {
                $group: {
                    _id: groupBy,
                    totalRevenue: { $sum: '$pricing.total' },
                    bookingCount: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.json({ revenue });
    } catch (error) {
        console.error('Revenue report error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', verifyToken, isAdmin, async (req, res) => {
    try {
        const users = await User.find({ role: 'user' })
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({ users });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/admin/analytics
// @desc    Get analytics data
// @access  Private/Admin
router.get('/analytics', verifyToken, isAdmin, async (req, res) => {
    try {
        // Most popular movies
        const popularMovies = await Booking.aggregate([
            { $match: { status: 'confirmed' } },
            { $group: { _id: '$movie', bookingCount: { $sum: 1 } } },
            { $sort: { bookingCount: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'movies',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'movieDetails'
                }
            },
            { $unwind: '$movieDetails' }
        ]);

        // Theater occupancy
        const theaterOccupancy = await Booking.aggregate([
            { $match: { status: 'confirmed' } },
            { $group: { _id: '$theater', bookingCount: { $sum: 1 } } },
            { $sort: { bookingCount: -1 } },
            {
                $lookup: {
                    from: 'theaters',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'theaterDetails'
                }
            },
            { $unwind: '$theaterDetails' }
        ]);

        res.json({
            popularMovies,
            theaterOccupancy
        });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

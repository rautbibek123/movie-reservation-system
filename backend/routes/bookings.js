const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Seat = require('../models/Seat');
const Showtime = require('../models/Showtime');
const { verifyToken } = require('../middleware/auth');
const { bookingValidation } = require('../middleware/validation');
const { calculatePricing, calculateRefund } = require('../utils/pricing');
const { generateQRCode } = require('../utils/qrcode');
const { emitSeatUpdate } = require('../config/socket');
const { sendBookingConfirmation, sendCancellationEmail } = require('../services/emailService');
const { logUserActivity } = require('../middleware/logging');

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Private
router.post('/', verifyToken, bookingValidation, async (req, res) => {
    try {
        console.log('📝 Booking request received:', req.body);
        const { showtimeId, seats: seatIds, foodItems = [], couponCode } = req.body;

        // Get showtime details
        const showtime = await Showtime.findById(showtimeId)
            .populate('movie', 'title posterUrl duration')
            .populate('theater', 'name address');

        if (!showtime || showtime.status !== 'active') {
            console.log('❌ Showtime not found or inactive');
            return res.status(404).json({ message: 'Showtime not found or inactive' });
        }

        console.log('✅ Showtime found:', showtime._id);

        // Get seats
        const seats = await Seat.find({
            _id: { $in: seatIds },
            showtime: showtimeId,
            lockedBy: req.userId
        });

        console.log(`🪑 Found ${seats.length} seats locked by user, expected ${seatIds.length}`);

        if (seats.length !== seatIds.length) {
            console.log('❌ Seat count mismatch');
            return res.status(400).json({ message: 'Some seats are not locked by you' });
        }

        // Verify all seats are still locked
        for (const seat of seats) {
            if (seat.status !== 'locked' || seat.lockedBy.toString() !== req.userId.toString()) {
                console.log(`❌ Seat ${seat.row}${seat.number} is not properly locked`);
                return res.status(400).json({ message: 'Seats are no longer locked. Please try again.' });
            }
        }

        console.log('✅ All seats verified as locked');

        // Calculate pricing
        const pricing = calculatePricing(seats, foodItems, null); // TODO: Add coupon support

        // Create booking
        const booking = new Booking({
            user: req.userId,
            showtime: showtimeId,
            movie: showtime.movie._id,
            theater: showtime.theater._id,
            seats: seatIds,
            seatDetails: seats.map(s => ({
                row: s.row,
                number: s.number,
                category: s.category,
                price: s.price
            })),
            foodItems,
            pricing,
            payment: {
                method: 'mock',
                status: 'completed', // Mock payment always succeeds
                transactionId: `MOCK_${Date.now()}`,
                paidAt: new Date()
            }
        });

        // Generate QR code
        const qrData = {
            bookingId: booking.bookingId,
            movieTitle: showtime.movie.title,
            theaterName: showtime.theater.name,
            date: showtime.date.toISOString().split('T')[0],
            time: showtime.startTime,
            seats: seats.map(s => `${s.row}${s.number}`).join(', ')
        };

        booking.qrCode = await generateQRCode(qrData);
        await booking.save();

        // Mark seats as booked
        await Seat.updateMany(
            { _id: { $in: seatIds } },
            {
                $set: {
                    status: 'booked',
                    booking: booking._id,
                    lockedBy: null,
                    lockedUntil: null
                }
            }
        );

        // Update showtime available seats
        showtime.availableSeats -= seats.length;
        await showtime.save();

        // Emit real-time update
        const allSeats = await Seat.find({ showtime: showtimeId });
        emitSeatUpdate(showtimeId, allSeats);

        // Populate booking for response and email
        await booking.populate('movie', 'title posterUrl duration');
        await booking.populate('theater', 'name address');
        await booking.populate('showtime', 'date startTime format language');
        await booking.populate('user', 'name email');

        // Send confirmation email (async, don't wait)
        sendBookingConfirmation(booking, booking.user).catch(err => console.error('Email error:', err));

        // Log booking creation
        await logUserActivity(req.userId, 'booking_create', req, {
            bookingId: booking.bookingId,
            movieTitle: showtime.movie.title,
            seats: seats.length
        });

        res.status(201).json({
            message: 'Booking created successfully',
            booking
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/bookings
// @desc    Get user bookings
// @access  Private
router.get('/', verifyToken, async (req, res) => {
    try {
        const { status } = req.query;

        let query = { user: req.userId };
        if (status) query.status = status;

        const bookings = await Booking.find(query)
            .populate('movie', 'title posterUrl duration certification')
            .populate('theater', 'name address')
            .populate('showtime', 'date startTime format language')
            .sort({ createdAt: -1 });

        res.json({ bookings });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/bookings/:id
// @desc    Get booking details
// @access  Private
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            user: req.userId
        })
            .populate('movie')
            .populate('theater')
            .populate('showtime');

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        res.json({ booking });
    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/bookings/:id/cancel
// @desc    Cancel booking
// @access  Private
router.post('/:id/cancel', verifyToken, async (req, res) => {
    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            user: req.userId,
            status: 'confirmed'
        })
            .populate('movie', 'title')
            .populate('user', 'name email');

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found or already cancelled' });
        }

        const showtime = await Showtime.findById(booking.showtime);

        // Calculate refund
        const refundAmount = calculateRefund(booking, showtime);

        if (refundAmount === 0) {
            return res.status(400).json({ message: 'Cancellation not allowed. Show is starting soon.' });
        }

        // Update booking
        booking.status = 'cancelled';
        booking.cancellation = {
            cancelledAt: new Date(),
            refundAmount,
            refundStatus: 'processed' // Mock refund
        };
        await booking.save();

        // Release seats
        await Seat.updateMany(
            { booking: booking._id },
            {
                $set: {
                    status: 'available',
                    booking: null
                }
            }
        );

        // Update showtime available seats
        showtime.availableSeats += booking.seats.length;
        await showtime.save();

        // Emit real-time update
        const allSeats = await Seat.find({ showtime: booking.showtime });
        emitSeatUpdate(booking.showtime, allSeats);

        // Send cancellation email
        sendCancellationEmail(booking, booking.user, refundAmount).catch(err => console.error('Email error:', err));

        // Log booking cancellation
        await logUserActivity(req.userId, 'booking_cancel', req, {
            bookingId: booking.bookingId,
            refundAmount
        });

        res.json({
            message: 'Booking cancelled successfully',
            refundAmount,
            booking
        });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/bookings/:id/ticket
// @desc    Get digital ticket
// @access  Private
router.get('/:id/ticket', verifyToken, async (req, res) => {
    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            user: req.userId
        })
            .populate('movie', 'title posterUrl')
            .populate('theater', 'name address')
            .populate('showtime', 'date startTime screen');

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        res.json({
            ticket: {
                bookingId: booking.bookingId,
                qrCode: booking.qrCode,
                movie: booking.movie,
                theater: booking.theater,
                showtime: booking.showtime,
                seats: booking.seatDetails,
                status: booking.status
            }
        });
    } catch (error) {
        console.error('Get ticket error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

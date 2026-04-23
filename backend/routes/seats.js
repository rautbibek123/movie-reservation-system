const express = require('express');
const router = express.Router();
const Seat = require('../models/Seat');
const { verifyToken, optionalAuth } = require('../middleware/auth');
const { emitSeatUpdate } = require('../config/socket');

// @route   GET /api/seats/showtime/:showtimeId
// @desc    Get seat map for showtime
// @access  Public
router.get('/showtime/:showtimeId', async (req, res) => {
    try {
        const seats = await Seat.find({ showtime: req.params.showtimeId });

        // Check and unlock expired seats
        let updated = false;
        for (const seat of seats) {
            if (seat.checkAndUnlock()) {
                await seat.save();
                updated = true;
            }
        }

        // If seats were unlocked, fetch fresh data
        const finalSeats = updated ? await Seat.find({ showtime: req.params.showtimeId }) : seats;

        res.json({ seats: finalSeats });
    } catch (error) {
        console.error('Get seats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/seats/lock
// @desc    Lock selected seats
// @access  Private
router.post('/lock', verifyToken, async (req, res) => {
    try {
        const { seatIds, showtimeId } = req.body;

        if (!seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
            return res.status(400).json({ message: 'Seat IDs are required' });
        }

        // Check if seats are available
        const seats = await Seat.find({
            _id: { $in: seatIds },
            showtime: showtimeId
        });

        if (seats.length !== seatIds.length) {
            return res.status(404).json({ message: 'Some seats not found' });
        }

        // Check if any seat is already booked or locked by someone else
        for (const seat of seats) {
            seat.checkAndUnlock(); // Unlock if expired

            if (seat.status === 'booked') {
                return res.status(400).json({ message: `Seat ${seat.row}${seat.number} is already booked` });
            }

            if (seat.status === 'locked' && seat.lockedBy.toString() !== req.userId.toString()) {
                return res.status(400).json({ message: `Seat ${seat.row}${seat.number} is locked by another user` });
            }
        }

        // Lock seats for 10 minutes
        const lockUntil = new Date(Date.now() + 10 * 60 * 1000);

        await Seat.updateMany(
            { _id: { $in: seatIds } },
            {
                $set: {
                    status: 'locked',
                    lockedBy: req.userId,
                    lockedUntil: lockUntil
                }
            }
        );

        // Get updated seats
        const lockedSeats = await Seat.find({ _id: { $in: seatIds } });

        // Emit real-time update
        const allSeats = await Seat.find({ showtime: showtimeId });
        emitSeatUpdate(showtimeId, allSeats);

        res.json({
            message: 'Seats locked successfully',
            seats: lockedSeats,
            lockedUntil: lockUntil
        });
    } catch (error) {
        console.error('Lock seats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/seats/unlock
// @desc    Unlock seats (user cancelled selection)
// @access  Private
router.post('/unlock', verifyToken, async (req, res) => {
    try {
        const { seatIds, showtimeId } = req.body;

        await Seat.updateMany(
            {
                _id: { $in: seatIds },
                lockedBy: req.userId,
                status: 'locked'
            },
            {
                $set: {
                    status: 'available',
                    lockedBy: null,
                    lockedUntil: null
                }
            }
        );

        // Emit real-time update
        const allSeats = await Seat.find({ showtime: showtimeId });
        emitSeatUpdate(showtimeId, allSeats);

        res.json({ message: 'Seats unlocked successfully' });
    } catch (error) {
        console.error('Unlock seats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/seats/best-available/:showtimeId
// @desc    Get best available seats
// @access  Public
router.get('/best-available/:showtimeId', async (req, res) => {
    try {
        const { count = 2, category = 'regular' } = req.query;

        const seats = await Seat.find({
            showtime: req.params.showtimeId,
            status: 'available',
            category
        }).sort({ row: 1, number: 1 }).limit(parseInt(count));

        res.json({ seats });
    } catch (error) {
        console.error('Get best seats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

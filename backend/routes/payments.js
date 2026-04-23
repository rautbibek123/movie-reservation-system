const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const khaltiService = require('../services/khaltiService');
const esewaService = require('../services/esewaService');
const Booking = require('../models/Booking');
const User = require('../models/User');

// @route   POST /api/payments/khalti/initiate
// @desc    Initiate Khalti payment
// @access  Private
router.post('/khalti/initiate', verifyToken, async (req, res) => {
    try {
        const { amount, bookingId } = req.body;

        if (!amount || !bookingId) {
            return res.status(400).json({ message: 'Amount and booking ID are required' });
        }

        // Get user data
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Convert NPR to paisa (1 NPR = 100 paisa)
        const amountInPaisa = Math.round(amount * 100);

        const customerInfo = {
            name: user.name || 'Customer',
            email: user.email,
            phone: user.phone || '9800000000'
        };

        const result = await khaltiService.initiatePayment(
            amountInPaisa,
            bookingId,
            customerInfo
        );

        if (!result.success) {
            return res.status(400).json({ message: result.error });
        }

        res.json({
            success: true,
            pidx: result.pidx,
            payment_url: result.payment_url,
            expires_at: result.expires_at
        });
    } catch (error) {
        console.error('Khalti initiate error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/payments/khalti/verify
// @desc    Verify Khalti payment
// @access  Private
router.post('/khalti/verify', verifyToken, async (req, res) => {
    try {
        const { pidx, bookingId } = req.body;

        if (!pidx || !bookingId) {
            return res.status(400).json({ message: 'Payment index and booking ID are required' });
        }

        const result = await khaltiService.verifyPayment(pidx);

        if (!result.success) {
            return res.status(400).json({ message: result.error });
        }

        // Update booking with payment info
        const booking = await Booking.findOne({ bookingId, user: req.userId });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        booking.payment.method = 'khalti';
        booking.payment.status = 'completed';
        booking.payment.transactionId = result.transactionId;
        booking.payment.paidAt = new Date();
        booking.paymentGateway = 'khalti';
        booking.paymentVerified = true;

        await booking.save();

        res.json({
            success: true,
            message: 'Payment verified successfully',
            booking
        });
    } catch (error) {
        console.error('Khalti verify error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/payments/esewa/initiate
// @desc    Initiate eSewa payment
// @access  Private
router.post('/esewa/initiate', verifyToken, async (req, res) => {
    try {
        const { amount, bookingId } = req.body;

        if (!amount || !bookingId) {
            return res.status(400).json({ message: 'Amount and booking ID are required' });
        }

        const result = esewaService.initiatePayment(amount, bookingId);

        if (!result.success) {
            return res.status(400).json({ message: result.error });
        }

        res.json({
            success: true,
            paymentUrl: result.paymentUrl,
            formData: result.formData
        });
    } catch (error) {
        console.error('eSewa initiate error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/payments/esewa/verify
// @desc    Verify eSewa payment (callback)
// @access  Public
router.get('/esewa/verify', async (req, res) => {
    try {
        const { data } = req.query;

        if (!data) {
            return res.status(400).json({ message: 'Payment data is required' });
        }

        const result = await esewaService.verifyPayment(data);

        if (!result.success) {
            return res.redirect(`${process.env.FRONTEND_URL}/payment/esewa/failure?error=${result.error}`);
        }

        // Update booking with payment info
        const booking = await Booking.findOne({ bookingId: result.transactionUuid });
        if (booking) {
            booking.payment.method = 'esewa';
            booking.payment.status = 'completed';
            booking.payment.transactionId = result.transactionId;
            booking.payment.paidAt = new Date();
            booking.paymentGateway = 'esewa';
            booking.paymentVerified = true;
            await booking.save();
        }

        res.redirect(`${process.env.FRONTEND_URL}/payment/esewa/success?ref=${result.transactionId}&bookingId=${result.transactionUuid}`);
    } catch (error) {
        console.error('eSewa verify error:', error);
        res.redirect(`${process.env.FRONTEND_URL}/payment/esewa/failure?error=verification_failed`);
    }
});

// @route   PUT /api/payments/mock/:bookingId
// @desc    Update booking for mock payment
// @access  Private
router.put('/mock/:bookingId', verifyToken, async (req, res) => {
    try {
        const { bookingId } = req.params;

        const booking = await Booking.findOne({ bookingId, user: req.userId });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        booking.payment.method = 'mock';
        booking.payment.status = 'completed';
        booking.payment.transactionId = `MOCK-${Date.now()}`;
        booking.payment.paidAt = new Date();
        booking.paymentGateway = 'mock';
        booking.paymentVerified = true;

        await booking.save();

        res.json({
            success: true,
            message: 'Mock payment completed',
            booking
        });
    } catch (error) {
        console.error('Mock payment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

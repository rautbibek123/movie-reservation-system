const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { sendFeedbackEmail } = require('../services/emailService');

// @route   POST /api/feedback
// @desc    Submit feedback
// @access  Private
router.post('/', verifyToken, async (req, res) => {
    try {
        const { subject, message } = req.body;

        if (!subject || !message) {
            return res.status(400).json({ message: 'Subject and message are required' });
        }

        const feedback = new Feedback({
            user: req.userId,
            email: req.user.email,
            subject,
            message
        });

        await feedback.save();
        await feedback.populate('user', 'name email');

        // Send email to admin
        await sendFeedbackEmail(feedback);

        res.status(201).json({
            message: 'Feedback submitted successfully',
            feedback
        });
    } catch (error) {
        console.error('Submit feedback error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/feedback
// @desc    Get all feedback (admin only)
// @access  Private/Admin
router.get('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const { status } = req.query;

        let query = {};
        if (status) query.status = status;

        const feedback = await Feedback.find(query)
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        res.json({ feedback });
    } catch (error) {
        console.error('Get feedback error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/feedback/:id/status
// @desc    Update feedback status
// @access  Private/Admin
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        if (!['new', 'reviewed', 'resolved'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const feedback = await Feedback.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        ).populate('user', 'name email');

        if (!feedback) {
            return res.status(404).json({ message: 'Feedback not found' });
        }

        res.json({ message: 'Status updated', feedback });
    } catch (error) {
        console.error('Update feedback status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

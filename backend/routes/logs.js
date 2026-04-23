const express = require('express');
const router = express.Router();
const UserLog = require('../models/UserLog');
const { verifyToken, isAdmin } = require('../middleware/auth');

// @route   GET /api/logs/user/:userId
// @desc    Get activity logs for a specific user
// @access  Private/Admin
router.get('/user/:userId', verifyToken, isAdmin, async (req, res) => {
    try {
        const { limit = 50, skip = 0, action } = req.query;

        let query = { user: req.params.userId };
        if (action) query.action = action;

        const logs = await UserLog.find(query)
            .populate('user', 'name email')
            .sort({ timestamp: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(skip));

        const total = await UserLog.countDocuments(query);

        res.json({ logs, total });
    } catch (error) {
        console.error('Get user logs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/logs/recent
// @desc    Get recent activity logs (all users)
// @access  Private/Admin
router.get('/recent', verifyToken, isAdmin, async (req, res) => {
    try {
        const { limit = 100, action, startDate, endDate } = req.query;

        let query = {};
        if (action) query.action = action;

        if (startDate || endDate) {
            query.timestamp = {};
            if (startDate) query.timestamp.$gte = new Date(startDate);
            if (endDate) query.timestamp.$lte = new Date(endDate);
        }

        const logs = await UserLog.find(query)
            .populate('user', 'name email')
            .sort({ timestamp: -1 })
            .limit(parseInt(limit));

        res.json({ logs });
    } catch (error) {
        console.error('Get recent logs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/logs/stats
// @desc    Get activity statistics
// @access  Private/Admin
router.get('/stats', verifyToken, isAdmin, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let matchQuery = {};
        if (startDate || endDate) {
            matchQuery.timestamp = {};
            if (startDate) matchQuery.timestamp.$gte = new Date(startDate);
            if (endDate) matchQuery.timestamp.$lte = new Date(endDate);
        }

        const actionStats = await UserLog.aggregate([
            { $match: matchQuery },
            { $group: { _id: '$action', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        const totalLogs = await UserLog.countDocuments(matchQuery);
        const uniqueUsers = await UserLog.distinct('user', matchQuery);

        res.json({
            totalLogs,
            uniqueUsers: uniqueUsers.length,
            actionStats
        });
    } catch (error) {
        console.error('Get logs stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

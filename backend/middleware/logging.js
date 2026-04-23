const UserLog = require('../models/UserLog');

// Helper function to log user activity
const logUserActivity = async (userId, action, req, details = {}) => {
    try {
        const ipAddress = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'];
        const userAgent = req.headers['user-agent'];

        await UserLog.create({
            user: userId,
            action,
            ipAddress,
            userAgent,
            details
        });
    } catch (error) {
        console.error('Error logging user activity:', error);
        // Don't throw error - logging failure shouldn't break the main flow
    }
};

module.exports = { logUserActivity };

const { body, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

// User registration validation
const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    validate
];

// Login validation
const loginValidation = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
];

// Booking validation
const bookingValidation = [
    body('showtimeId').notEmpty().withMessage('Showtime ID is required'),
    body('seats').isArray({ min: 1 }).withMessage('At least one seat must be selected'),
    validate
];

module.exports = {
    validate,
    registerValidation,
    loginValidation,
    bookingValidation
};

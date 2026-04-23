const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const { verifyToken, isAdmin } = require('../middleware/auth');

// @route   POST /api/coupons/validate
// @desc    Validate coupon code
// @access  Public
router.post('/validate', async (req, res) => {
    try {
        const { code, amount } = req.body;

        const coupon = await Coupon.findOne({ code: code.toUpperCase() });

        if (!coupon) {
            return res.status(404).json({ message: 'Invalid coupon code' });
        }

        if (!coupon.isValid()) {
            return res.status(400).json({ message: 'Coupon is expired or no longer valid' });
        }

        if (amount < coupon.minAmount) {
            return res.status(400).json({
                message: `Minimum amount of ₹${coupon.minAmount} required to use this coupon`
            });
        }

        // Calculate discount
        let discount = 0;
        if (coupon.discountType === 'percentage') {
            discount = amount * (coupon.discountValue / 100);
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
                discount = coupon.maxDiscount;
            }
        } else {
            discount = coupon.discountValue;
        }

        res.json({
            valid: true,
            coupon: {
                code: coupon.code,
                description: coupon.description,
                discountType: coupon.discountType,
                discountValue: coupon.discountValue,
                discount: Math.round(discount * 100) / 100
            }
        });
    } catch (error) {
        console.error('Validate coupon error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/coupons
// @desc    Get all coupons (Admin only)
// @access  Private/Admin
router.get('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.json({ coupons });
    } catch (error) {
        console.error('Get coupons error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/coupons
// @desc    Create coupon (Admin only)
// @access  Private/Admin
router.post('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const coupon = new Coupon(req.body);
        await coupon.save();

        res.status(201).json({
            message: 'Coupon created successfully',
            coupon
        });
    } catch (error) {
        console.error('Create coupon error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/coupons/:id
// @desc    Update coupon (Admin only)
// @access  Private/Admin
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        res.json({
            message: 'Coupon updated successfully',
            coupon
        });
    } catch (error) {
        console.error('Update coupon error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/coupons/:id
// @desc    Delete coupon (Admin only)
// @access  Private/Admin
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndDelete(req.params.id);

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        res.json({ message: 'Coupon deleted successfully' });
    } catch (error) {
        console.error('Delete coupon error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

/**
 * Calculate dynamic pricing based on various factors
 */
const calculatePricing = (seats, foodItems = [], coupon = null) => {
    // Calculate seat prices
    const seatSubtotal = seats.reduce((total, seat) => total + seat.price, 0);

    // Calculate food prices
    const foodSubtotal = foodItems.reduce((total, item) => total + (item.price * item.quantity), 0);

    const subtotal = seatSubtotal + foodSubtotal;

    // Calculate convenience fee (₹20 per ticket + 2% of total)
    const convenienceFee = (seats.length * 20) + (subtotal * 0.02);

    // Calculate taxes (18% GST)
    const taxes = (subtotal + convenienceFee) * 0.18;

    // Calculate discount
    let discount = 0;
    if (coupon && coupon.isValid()) {
        if (coupon.discountType === 'percentage') {
            discount = subtotal * (coupon.discountValue / 100);
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
                discount = coupon.maxDiscount;
            }
        } else if (coupon.discountType === 'fixed') {
            discount = coupon.discountValue;
        }
    }

    const total = subtotal + convenienceFee + taxes - discount;

    return {
        subtotal: Math.round(subtotal * 100) / 100,
        convenienceFee: Math.round(convenienceFee * 100) / 100,
        taxes: Math.round(taxes * 100) / 100,
        discount: Math.round(discount * 100) / 100,
        total: Math.round(total * 100) / 100
    };
};

/**
 * Calculate refund amount based on cancellation time
 */
const calculateRefund = (booking, showtime) => {
    const now = new Date();
    const showtimeDate = new Date(showtime.date);
    const [hours, minutes] = showtime.startTime.split(':');
    showtimeDate.setHours(parseInt(hours), parseInt(minutes));

    const hoursUntilShow = (showtimeDate - now) / (1000 * 60 * 60);

    let refundPercentage = 0;

    if (hoursUntilShow > 24) {
        refundPercentage = 100; // Full refund
    } else if (hoursUntilShow > 4) {
        refundPercentage = 75; // 75% refund
    } else if (hoursUntilShow > 2) {
        refundPercentage = 50; // 50% refund
    } else {
        refundPercentage = 0; // No refund
    }

    const refundAmount = (booking.pricing.total * refundPercentage) / 100;
    return Math.round(refundAmount * 100) / 100;
};

module.exports = {
    calculatePricing,
    calculateRefund
};

import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { bookingService, couponService } from '../services';
import { clearBooking, setCoupon as setReduxCoupon } from '../store/bookingSlice';
import toast from 'react-hot-toast';
import BackButton from '../components/common/BackButton';

const Checkout = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { selectedSeats, foodItems, movie, showtime, theater } = useSelector((state) => state.booking);
    const [coupon, setCoupon] = useState('');
    const [discount, setDiscount] = useState(0);
    const [errorMsg, setErrorMsg] = useState('');

    const seatCost = selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const foodCost = foodItems.reduce((sum, f) => sum + (f.price * f.quantity), 0);
    const subtotal = seatCost + foodCost;
    const tax = Math.round(subtotal * 0.18); // 18% GST
    const totalAmount = () => {
        return subtotal + tax - discount;
    };

    const couponMutation = useMutation({
        mutationFn: (code) => couponService.validateCoupon(code, subtotal + tax),
        onSuccess: (data) => {
            setDiscount(data.coupon?.discount || 0);
            dispatch(setReduxCoupon(data));
            setErrorMsg('');
            toast.success('Coupon applied!');
        },
        onError: (error) => {
            setErrorMsg('Invalid coupon');
            setDiscount(0);
            toast.error('Invalid coupon');
        },
    });

    const bookingMutation = useMutation({
        mutationFn: (bookingData) => bookingService.createBooking(bookingData),
        onSuccess: () => {
            dispatch(clearBooking());
            navigate('/payment-success');
        },
        onError: (error) => {
            console.error('Booking error:', error);
            console.error('Error response:', error.response?.data);
            const errorMessage = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Booking failed';
            setErrorMsg(errorMessage);
            toast.error(errorMessage);
        },
    });

    const applyCoupon = () => {
        if (coupon.trim()) {
            couponMutation.mutate(coupon.trim());
        }
    };

    const handlePay = async () => {
        try {
            const payload = {
                showtimeId: showtime?._id,
                seats: selectedSeats.map((s) => s._id),
                foodItems: foodItems.map((f) => ({
                    item: f._id,
                    name: f.name,
                    quantity: f.quantity,
                    price: f.price
                })),
                couponCode: discount ? coupon : undefined,
            };

            console.log('Creating booking:', payload);

            // Create booking first
            const response = await bookingService.createBooking(payload);
            const booking = response.booking;

            // Redirect to payment gateway with booking data
            navigate('/payment', {
                state: {
                    bookingData: {
                        bookingId: booking.bookingId,
                        total: booking.pricing.total,
                        subtotal: booking.pricing.subtotal,
                        tax: booking.pricing.taxes,
                        discount: booking.pricing.discount
                    }
                }
            });
        } catch (error) {
            console.error('Booking error:', error);
            const errorMessage = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Booking failed';
            setErrorMsg(errorMessage);
            toast.error(errorMessage);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <BackButton />
            <h1 className="text-3xl font-bold gradient-text mb-8">Checkout</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Booking Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Movie Details Card */}
                    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                        <h2 className="text-xl font-semibold mb-4 text-white flex items-center">
                            <span className="w-1 h-6 bg-yellow-500 mr-3 rounded-full"></span>
                            Booking Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-gray-400 text-sm mb-1">Movie</p>
                                <p className="text-lg font-medium text-white">{movie?.title || 'Selected Movie'}</p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm mb-1">Theater</p>
                                <p className="text-lg font-medium text-white">{theater?.name || 'Selected Theater'}</p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm mb-1">Date & Time</p>
                                <p className="text-lg font-medium text-white">
                                    {showtime?.date ? new Date(showtime.date).toLocaleDateString() : 'Date'} • {showtime?.time || 'Time'}
                                </p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm mb-1">Screen</p>
                                <p className="text-lg font-medium text-white">{showtime?.screen?.name || 'Screen 1'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Seats & Food Card */}
                    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                        <h2 className="text-xl font-semibold mb-4 text-white flex items-center">
                            <span className="w-1 h-6 bg-yellow-500 mr-3 rounded-full"></span>
                            Order Items
                        </h2>

                        {/* Seats */}
                        <div className="mb-6">
                            <h3 className="text-gray-400 text-sm mb-3 uppercase tracking-wider">Seats</h3>
                            <div className="flex flex-wrap gap-2">
                                {selectedSeats.map(seat => (
                                    <span key={seat._id} className="px-3 py-1 bg-gray-800 rounded text-sm text-white border border-gray-700">
                                        {seat.row}{seat.number} <span className="text-gray-500 ml-1">({seat.type})</span>
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Food */}
                        {foodItems.length > 0 && (
                            <div>
                                <h3 className="text-gray-400 text-sm mb-3 uppercase tracking-wider">Food & Beverages</h3>
                                <div className="space-y-2">
                                    {foodItems.map(item => (
                                        <div key={item._id} className="flex justify-between items-center bg-gray-800/50 p-3 rounded">
                                            <div className="flex items-center">
                                                <span className="text-white">{item.name}</span>
                                                <span className="text-gray-500 text-sm ml-2">x{item.quantity}</span>
                                            </div>
                                            <span className="text-white">₹{item.price * item.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column - Payment Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 sticky top-24">
                        <h2 className="text-xl font-semibold mb-6 text-white">Payment Summary</h2>

                        {/* Coupon Input */}
                        <div className="mb-6">
                            <label className="block text-sm text-gray-400 mb-2">Have a coupon code?</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={coupon}
                                    onChange={(e) => setCoupon(e.target.value)}
                                    placeholder="Enter code"
                                    className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                                />
                                <button
                                    className="px-4 py-2 bg-gray-800 text-yellow-500 font-medium rounded border border-gray-700 hover:bg-gray-700 transition-colors disabled:opacity-50"
                                    onClick={applyCoupon}
                                    disabled={couponMutation.isPending || !coupon}
                                >
                                    {couponMutation.isPending ? '...' : 'Apply'}
                                </button>
                            </div>
                            {errorMsg && <p className="text-red-500 text-sm mt-2">{errorMsg}</p>}
                            {discount > 0 && <p className="text-green-500 text-sm mt-2">Coupon applied successfully!</p>}
                        </div>

                        {/* Price Breakdown */}
                        <div className="space-y-3 mb-6 pb-6 border-b border-gray-800">
                            <div className="flex justify-between text-gray-400">
                                <span>Ticket Total ({selectedSeats.length})</span>
                                <span>₹{seatCost}</span>
                            </div>
                            {foodCost > 0 && (
                                <div className="flex justify-between text-gray-400">
                                    <span>Food & Beverages</span>
                                    <span>₹{foodCost}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-gray-400">
                                <span>Taxes & Fees (18%)</span>
                                <span>₹{tax}</span>
                            </div>
                            {discount > 0 && (
                                <div className="flex justify-between text-green-500">
                                    <span>Discount</span>
                                    <span>-₹{discount}</span>
                                </div>
                            )}
                        </div>

                        {/* Total */}
                        <div className="flex justify-between items-end mb-8">
                            <span className="text-gray-300 font-medium">Grand Total</span>
                            <span className="text-3xl font-bold text-yellow-500">₹{totalAmount()}</span>
                        </div>

                        <button
                            className="w-full btn-primary py-4 text-lg font-bold shadow-lg shadow-yellow-500/20"
                            onClick={handlePay}
                            disabled={bookingMutation.isPending}
                        >
                            {bookingMutation.isPending ? 'Processing Payment...' : 'Proceed to Pay'}
                        </button>

                        <p className="text-center text-gray-500 text-xs mt-4">
                            By proceeding, you agree to our Terms and Conditions
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;

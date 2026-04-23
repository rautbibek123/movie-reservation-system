import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { bookingService } from '../services';
import { QRCodeCanvas } from 'qrcode.react';
import BackButton from '../components/common/BackButton';
import { useSelector } from 'react-redux';
import { Download } from 'lucide-react';

const BookingDetails = () => {
    const { id } = useParams();
    const user = useSelector((state) => state.auth.user);

    const { data: booking, isLoading, error } = useQuery({
        queryKey: ['booking', id],
        queryFn: () => bookingService.getBookingById(id)
    });

    const handleDownload = () => {
        window.print();
    };

    if (isLoading) return <div className="text-center py-12">Loading booking details...</div>;
    if (error) return <div className="text-center py-12 text-red-500">Failed to load booking.</div>;

    return (
        <div className="min-h-screen bg-gray-900">
            {/* Print-hidden controls */}
            <div className="print:hidden container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <BackButton />
                    <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        Download Receipt
                    </button>
                </div>
            </div>

            {/* Receipt content - shows on screen and when printing */}
            <div className="receipt-container max-w-4xl mx-auto bg-white text-black p-8 rounded-lg print:shadow-none">
                {/* Header */}
                <div className="text-center border-b-2 border-gray-800 pb-6 mb-8">
                    <h1 className="text-4xl font-bold text-red-600 mb-2">🎬 CineBook</h1>
                    <p className="text-lg text-gray-600">Booking ID: {booking.bookingId}</p>
                    <div className="mt-3">
                        <span className={`inline-block px-4 py-1 rounded-full text-sm font-semibold ${booking.status === 'confirmed' ? 'bg-green-500 text-white' :
                                booking.status === 'cancelled' ? 'bg-red-500 text-white' :
                                    'bg-gray-500 text-white'
                            }`}>
                            {booking.status?.toUpperCase()}
                        </span>
                    </div>
                </div>

                {/* Movie Details */}
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 border-b border-gray-300 pb-2 mb-4">Movie Details</h2>
                    <div className="space-y-3">
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Movie:</span>
                            <span className="text-gray-900 font-semibold">{booking.movie?.title || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Theater:</span>
                            <span className="text-gray-900 font-semibold">{booking.theater?.name || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Date:</span>
                            <span className="text-gray-900 font-semibold">
                                {booking.showtime?.date ? new Date(booking.showtime.date).toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                }) : 'N/A'}
                            </span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Show Time:</span>
                            <span className="text-gray-900 font-semibold">{booking.showtime?.startTime || 'N/A'}</span>
                        </div>
                    </div>
                </div>

                {/* Seat Information */}
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 border-b border-gray-300 pb-2 mb-4">Seat Information</h2>
                    <div className="space-y-3">
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Seats:</span>
                            <span className="text-gray-900 font-semibold">
                                {booking.seatDetails?.map(s => `${s.row}${s.number}`).join(', ') || 'N/A'}
                            </span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Number of Seats:</span>
                            <span className="text-gray-900 font-semibold">{booking.seatDetails?.length || 0}</span>
                        </div>
                    </div>
                </div>

                {/* Food Items */}
                {booking.foodItems && booking.foodItems.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-gray-800 border-b border-gray-300 pb-2 mb-4">Food Items</h2>
                        <div className="space-y-3">
                            {booking.foodItems.map((item, index) => (
                                <div key={index} className="flex justify-between py-2 border-b border-dotted border-gray-300">
                                    <span className="text-gray-600 font-medium">{item.name} x {item.quantity}</span>
                                    <span className="text-gray-900 font-semibold">₹{item.price * item.quantity}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Booking Information */}
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 border-b border-gray-300 pb-2 mb-4">Booking Information</h2>
                    <div className="space-y-3">
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Booked By:</span>
                            <span className="text-gray-900 font-semibold">{user?.name || user?.email || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Booking Time:</span>
                            <span className="text-gray-900 font-semibold">
                                {new Date(booking.createdAt).toLocaleString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Payment Method:</span>
                            <span className="text-gray-900 font-semibold">{booking.payment?.method?.toUpperCase() || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-dotted border-gray-300">
                            <span className="text-gray-600 font-medium">Transaction ID:</span>
                            <span className="text-gray-900 font-semibold">{booking.payment?.transactionId || 'N/A'}</span>
                        </div>
                    </div>
                </div>

                {/* Total */}
                <div className="border-t-2 border-gray-800 pt-6 mb-8">
                    <div className="text-right">
                        <p className="text-3xl font-bold text-red-600">
                            Total Amount: ₹{booking.pricing?.total || 0}
                        </p>
                    </div>
                </div>

                {/* QR Code */}
                <div className="flex justify-center mb-8 print:mb-4">
                    <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">Scan QR Code at Theater</p>
                        <QRCodeCanvas value={booking.bookingId || booking._id} size={150} />
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center border-t border-gray-300 pt-6 text-gray-600 text-sm">
                    <p className="mb-1">Thank you for booking with CineBook!</p>
                    <p>For any queries, please contact support@cinebook.com</p>
                </div>
            </div>

            <style jsx>{`
                @media print {
                    body {
                        background: white;
                    }
                    .receipt-container {
                        box-shadow: none;
                        margin: 0;
                        padding: 20px;
                    }
                }
            `}</style>
        </div>
    );
};

export default BookingDetails;

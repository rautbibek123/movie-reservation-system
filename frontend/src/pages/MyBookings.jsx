import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { bookingService } from '../services';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/common/BackButton';
import { FileText, Download } from 'lucide-react';
import { useSelector } from 'react-redux';

const MyBookings = () => {
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);

    const { data: bookings, isLoading, error } = useQuery({
        queryKey: ['myBookings'],
        queryFn: () => bookingService.getBookings()
    });

    const handleViewReceipt = (bookingId) => {
        navigate(`/bookings/${bookingId}`);
    };

    const handleDownloadReceipt = async (booking) => {
        try {
            // Create a printable receipt HTML
            const receiptWindow = window.open('', '_blank');

            const receiptHTML = `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Booking Receipt - ${booking.bookingId}</title>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            max-width: 800px;
                            margin: 40px auto;
                            padding: 20px;
                            background: white;
                            color: black;
                        }
                        .header {
                            text-align: center;
                            border-bottom: 2px solid #333;
                            padding-bottom: 20px;
                            margin-bottom: 30px;
                        }
                        .header h1 {
                            color: #d32f2f;
                            margin: 0;
                        }
                        .booking-id {
                            font-size: 18px;
                            color: #666;
                            margin-top: 10px;
                        }
                        .section {
                            margin-bottom: 25px;
                        }
                        .section-title {
                            font-weight: bold;
                            font-size: 16px;
                            color: #333;
                            margin-bottom: 10px;
                            border-bottom: 1px solid #ddd;
                            padding-bottom: 5px;
                        }
                        .info-row {
                            display: flex;
                            justify-content: space-between;
                            padding: 8px 0;
                            border-bottom: 1px dotted #ddd;
                        }
                        .label {
                            color: #666;
                            font-weight: 500;
                        }
                        .value {
                            color: #333;
                            font-weight: 600;
                        }
                        .total {
                            font-size: 24px;
                            color: #d32f2f;
                            text-align: right;
                            margin-top: 20px;
                            padding-top: 20px;
                            border-top: 2px solid #333;
                        }
                        .status-badge {
                            display: inline-block;
                            padding: 5px 15px;
                            border-radius: 20px;
                            font-size: 12px;
                            font-weight: bold;
                        }
                        .status-confirmed {
                            background: #4caf50;
                            color: white;
                        }
                        .footer {
                            text-align: center;
                            margin-top: 40px;
                            padding-top: 20px;
                            border-top: 1px solid #ddd;
                            color: #666;
                            font-size: 12px;
                        }
                        @media print {
                            body {
                                margin: 0;
                                padding: 20px;
                            }
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>🎬 CineBook</h1>
                        <div class="booking-id">Booking ID: ${booking.bookingId}</div>
                        <div style="margin-top: 10px;">
                            <span class="status-badge status-${booking.status}">${booking.status?.toUpperCase()}</span>
                        </div>
                    </div>

                    <div class="section">
                        <div class="section-title">Movie Details</div>
                        <div class="info-row">
                            <span class="label">Movie:</span>
                            <span class="value">${booking.movie?.title || 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Theater:</span>
                            <span class="value">${booking.theater?.name || 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Date:</span>
                            <span class="value">${booking.showtime?.date ? new Date(booking.showtime.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Show Time:</span>
                            <span class="value">${booking.showtime?.startTime || 'N/A'}</span>
                        </div>
                    </div>

                    <div class="section">
                        <div class="section-title">Seat Information</div>
                        <div class="info-row">
                            <span class="label">Seats:</span>
                            <span class="value">${booking.seatDetails?.map(s => `${s.row}${s.number}`).join(', ') || 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Number of Seats:</span>
                            <span class="value">${booking.seatDetails?.length || 0}</span>
                        </div>
                    </div>

                    ${booking.foodItems && booking.foodItems.length > 0 ? `
                    <div class="section">
                        <div class="section-title">Food Items</div>
                        ${booking.foodItems.map(item => `
                            <div class="info-row">
                                <span class="label">${item.name} x ${item.quantity}</span>
                                <span class="value">₹${item.price * item.quantity}</span>
                            </div>
                        `).join('')}
                    </div>
                    ` : ''}

                    <div class="section">
                        <div class="section-title">Booking Information</div>
                        <div class="info-row">
                            <span class="label">Booked By:</span>
                            <span class="value">${user?.name || user?.email || 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Booking Time:</span>
                            <span class="value">${new Date(booking.createdAt).toLocaleString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Payment Method:</span>
                            <span class="value">${booking.payment?.method?.toUpperCase() || 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Transaction ID:</span>
                            <span class="value">${booking.payment?.transactionId || 'N/A'}</span>
                        </div>
                    </div>

                    <div class="total">
                        Total Amount: ₹${booking.pricing?.total || 0}
                    </div>

                    <div class="footer">
                        <p>Thank you for booking with CineBook!</p>
                        <p>For any queries, please contact support@cinebook.com</p>
                    </div>
                </body>
                </html>
            `;

            receiptWindow.document.write(receiptHTML);
            receiptWindow.document.close();

            // Wait for content to load, then trigger print
            setTimeout(() => {
                receiptWindow.print();
            }, 500);
        } catch (error) {
            console.error('Download receipt error:', error);
            alert('Failed to download receipt');
        }
    };

    const useCancelBooking = () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (bookingId) => bookingService.cancelBooking(bookingId),
            onSuccess: (data) => {
                toast.success(`Booking cancelled. Refund of ₹${data.refundAmount} initiated.`);
                queryClient.invalidateQueries(['myBookings']);
            },
            onError: (error) => {
                toast.error(error.response?.data?.message || 'Failed to cancel booking');
            }
        });
    };

    const cancelMutation = useCancelBooking();

    const handleCancelBooking = async (booking) => {
        if (!window.confirm('Are you sure you want to cancel this booking? Refund will be processed according to our policy.')) {
            return;
        }
        cancelMutation.mutate(booking._id);
    };

    if (isLoading) return <div className="text-center py-12">Loading bookings...</div>;
    if (error) return <div className="text-center py-12 text-red-500">Failed to load bookings.</div>;

    return (
        <div className="container mx-auto px-4 py-12">
            <BackButton />
            <h1 className="text-4xl font-bold gradient-text mb-8">My Bookings</h1>
            {bookings?.length === 0 ? (
                <p className="text-gray-400">You have no bookings yet.</p>
            ) : (
                <div className="space-y-4">
                    {bookings.map((b) => (
                        <div key={b._id} className="p-6 border border-gray-700 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-all">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <h2 className="text-xl font-semibold text-white mb-2">
                                        {b.movie?.title || 'Movie'}
                                    </h2>
                                    <div className="space-y-1 text-sm text-gray-300">
                                        <p><span className="text-gray-400">Booking ID:</span> {b.bookingId}</p>
                                        <p><span className="text-gray-400">Theater:</span> {b.theater?.name || 'N/A'}</p>
                                        <p><span className="text-gray-400">Date:</span> {b.showtime?.date ? new Date(b.showtime.date).toLocaleDateString() : 'N/A'}</p>
                                        <p><span className="text-gray-400">Time:</span> {b.showtime?.startTime || 'N/A'}</p>
                                        <p><span className="text-gray-400">Seats:</span> {b.seatDetails?.map(s => `${s.row}${s.number}`).join(', ') || 'N/A'}</p>
                                        <p><span className="text-gray-400">Booked By:</span> {user?.name || user?.email || 'N/A'}</p>
                                        <p><span className="text-gray-400">Booking Time:</span> {new Date(b.createdAt).toLocaleString()}</p>
                                        <p className="text-lg font-semibold text-green-400 mt-2">
                                            Total: ₹{b.pricing?.total || 0}
                                        </p>
                                        <p>
                                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${b.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                                                b.status === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                                                    'bg-gray-500/20 text-gray-400'
                                                }`}>
                                                {b.status?.toUpperCase()}
                                            </span>
                                        </p>
                                        {b.status === 'cancelled' && b.cancellation && (
                                            <p className="text-red-400 text-sm mt-1">
                                                Refund Amount: ₹{b.cancellation.refundAmount}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 ml-4">
                                    <button
                                        onClick={() => handleViewReceipt(b._id)}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                    >
                                        <FileText className="w-4 h-4" />
                                        View Receipt
                                    </button>
                                    <button
                                        onClick={() => handleDownloadReceipt(b)}
                                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        Download
                                    </button>
                                    {b.status === 'confirmed' && (
                                        <button
                                            onClick={() => handleCancelBooking(b)}
                                            disabled={cancelMutation.isPending}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50"
                                        >
                                            {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Booking'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyBookings;

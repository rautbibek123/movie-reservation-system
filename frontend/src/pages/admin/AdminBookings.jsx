import React, { useEffect, useState } from 'react';
import { adminService } from '../../services';

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        status: '',
        startDate: '',
        endDate: ''
    });

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const data = await adminService.getAllBookings(filters);
            setBookings(data || []);
        } catch (err) {
            setError('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, [filters]); // Re-fetch when filters change

    const handleFilterChange = e => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleStatusUpdate = async (id, newStatus) => {
        if (!window.confirm(`Change booking status to ${newStatus}?`)) return;
        try {
            await adminService.updateBookingStatus(id, newStatus);
            fetchBookings();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Admin - Bookings Management</h1>

            <div className="flex space-x-4 mb-6 bg-gray-900 p-4 rounded-lg">
                <select name="status" value={filters.status} onChange={handleFilterChange} className="input-field">
                    <option value="">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                </select>
                <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="input-field" placeholder="Start Date" />
                <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="input-field" placeholder="End Date" />
                <button onClick={fetchBookings} className="btn-primary">Refresh</button>
            </div>

            {error && <p className="text-red-500 mb-2">{error}</p>}

            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="admin-table w-full text-left">
                        <thead className="bg-gray-800">
                            <tr>
                                <th className="p-2">Booking ID</th>
                                <th className="p-2">User</th>
                                <th className="p-2">Movie</th>
                                <th className="p-2">Theater</th>
                                <th className="p-2">Date/Time</th>
                                <th className="p-2">Seats</th>
                                <th className="p-2">Amount</th>
                                <th className="p-2">Status</th>
                                <th className="p-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(booking => (
                                <tr key={booking._id} className="border-b border-gray-700 hover:bg-gray-800/50">
                                    <td className="p-2 font-mono text-xs">{booking.bookingId}</td>
                                    <td className="p-2">
                                        <div className="text-sm font-semibold">{booking.user?.name || 'Guest'}</div>
                                        <div className="text-xs text-gray-400">{booking.user?.email}</div>
                                    </td>
                                    <td className="p-2">{booking.movie?.title}</td>
                                    <td className="p-2">{booking.theater?.name}</td>
                                    <td className="p-2">
                                        <div className="text-sm">{booking.showtime?.date?.split('T')[0]}</div>
                                        <div className="text-xs text-gray-400">{booking.showtime?.startTime}</div>
                                    </td>
                                    <td className="p-2 text-xs max-w-[150px] truncate" title={booking.seats?.map(s => `${s.row}${s.number}`).join(', ')}>
                                        {booking.seats?.map(s => `${s.row}${s.number}`).join(', ')}
                                    </td>
                                    <td className="p-2">₹{booking.totalAmount}</td>
                                    <td className="p-2">
                                        <span className={`px-2 py-1 rounded text-xs font-bold
                        ${booking.status === 'confirmed' ? 'bg-green-600 text-white' :
                                                booking.status === 'cancelled' ? 'bg-red-600 text-white' :
                                                    'bg-yellow-600 text-white'}`}>
                                            {booking.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="p-2">
                                        {booking.status !== 'cancelled' && (
                                            <button className="text-red-400 hover:text-red-300 text-sm underline" onClick={() => handleStatusUpdate(booking._id, 'cancelled')}>
                                                Cancel
                                            </button>
                                        )}
                                        {booking.status === 'pending' && (
                                            <button className="text-green-400 hover:text-green-300 text-sm underline ml-2" onClick={() => handleStatusUpdate(booking._id, 'confirmed')}>
                                                Confirm
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminBookings;

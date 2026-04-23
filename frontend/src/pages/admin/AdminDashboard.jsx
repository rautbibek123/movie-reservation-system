import React, { useEffect, useState } from 'react';
import { adminService } from '../../services';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [revenue, setRevenue] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, analyticsData, revenueData] = await Promise.all([
                    adminService.getDashboard(),
                    adminService.getAnalytics ? adminService.getAnalytics() : Promise.resolve(null), // Handle if getAnalytics missing
                    adminService.getRevenue ? adminService.getRevenue() : Promise.resolve(null)
                ]);

                setStats(statsData.stats);
                setAnalytics(analyticsData);
                setRevenue(revenueData?.revenue);
            } catch (err) {
                console.error(err);
                setError('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="p-8">Loading dashboard...</div>;
    if (error) return <div className="p-8 text-red-500">{error}</div>;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Revenue" value={`₹${stats?.revenue?.toLocaleString() || 0}`} color="bg-green-600" />
                <StatCard title="Total Bookings" value={stats?.bookings || 0} color="bg-blue-600" />
                <StatCard title="Active Users" value={stats?.users || 0} color="bg-purple-600" />
                <StatCard title="Movies / Theaters" value={`${stats?.movies || 0} / ${stats?.theaters || 0}`} color="bg-orange-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Popular Movies */}
                <div className="bg-gray-900 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Popular Movies</h2>
                    <div className="space-y-4">
                        {analytics?.popularMovies?.map((item, index) => (
                            <div key={index} className="flex justify-between items-center border-b border-gray-800 pb-2">
                                <span className="text-gray-300">{item.movieDetails?.title || 'Unknown'}</span>
                                <span className="font-bold">{item.bookingCount} bookings</span>
                            </div>
                        ))}
                        {(!analytics?.popularMovies || analytics.popularMovies.length === 0) && (
                            <p className="text-gray-500">No data available</p>
                        )}
                    </div>
                </div>

                {/* Theater Occupancy */}
                <div className="bg-gray-900 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold mb-4">Top Theaters</h2>
                    <div className="space-y-4">
                        {analytics?.theaterOccupancy?.map((item, index) => (
                            <div key={index} className="flex justify-between items-center border-b border-gray-800 pb-2">
                                <span className="text-gray-300">{item.theaterDetails?.name || 'Unknown'}</span>
                                <span className="font-bold">{item.bookingCount} bookings</span>
                            </div>
                        ))}
                        {(!analytics?.theaterOccupancy || analytics.theaterOccupancy.length === 0) && (
                            <p className="text-gray-500">No data available</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, color }) => (
    <div className={`${color} p-6 rounded-lg shadow-lg`}>
        <h3 className="text-gray-200 text-sm font-medium uppercase">{title}</h3>
        <p className="text-3xl font-bold text-white mt-2">{value}</p>
    </div>
);

export default AdminDashboard;

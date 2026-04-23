import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Clock, User, Activity, Filter } from 'lucide-react';

const AdminLogs = () => {
    const [filters, setFilters] = useState({
        action: '',
        startDate: '',
        endDate: '',
        limit: 100
    });

    const { data: logsData, isLoading } = useQuery({
        queryKey: ['logs', filters],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (filters.action) params.append('action', filters.action);
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);
            params.append('limit', filters.limit);

            const response = await api.get(`/logs/recent?${params}`);
            return response.data;
        }
    });

    const { data: stats } = useQuery({
        queryKey: ['logs-stats', filters.startDate, filters.endDate],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);

            const response = await api.get(`/logs/stats?${params}`);
            return response.data;
        }
    });

    const actionTypes = [
        { value: '', label: 'All Actions' },
        { value: 'login', label: 'Login' },
        { value: 'logout', label: 'Logout' },
        { value: 'register', label: 'Register' },
        { value: 'email_verify', label: 'Email Verify' },
        { value: 'otp_resend', label: 'OTP Resend' },
        { value: 'password_change', label: 'Password Change' },
        { value: 'profile_update', label: 'Profile Update' },
        { value: 'booking_create', label: 'Booking Create' },
        { value: 'booking_cancel', label: 'Booking Cancel' },
        { value: 'failed_login', label: 'Failed Login' }
    ];

    const getActionColor = (action) => {
        const colors = {
            login: 'bg-green-500/20 text-green-400',
            logout: 'bg-gray-500/20 text-gray-400',
            register: 'bg-blue-500/20 text-blue-400',
            email_verify: 'bg-purple-500/20 text-purple-400',
            booking_create: 'bg-yellow-500/20 text-yellow-400',
            booking_cancel: 'bg-red-500/20 text-red-400',
            failed_login: 'bg-red-600/20 text-red-500'
        };
        return colors[action] || 'bg-gray-500/20 text-gray-400';
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString();
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-4xl font-bold gradient-text mb-2">Activity Logs</h1>
                <p className="text-gray-400">Monitor user activity and system events</p>
            </div>

            {/* Statistics */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="card">
                        <div className="flex items-center gap-4">
                            <div className="bg-blue-600/20 p-3 rounded-lg">
                                <Activity className="w-6 h-6 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">Total Events</p>
                                <p className="text-2xl font-bold">{stats.totalLogs}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card">
                        <div className="flex items-center gap-4">
                            <div className="bg-green-600/20 p-3 rounded-lg">
                                <User className="w-6 h-6 text-green-500" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">Active Users</p>
                                <p className="text-2xl font-bold">{stats.uniqueUsers}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card">
                        <div className="flex items-center gap-4">
                            <div className="bg-purple-600/20 p-3 rounded-lg">
                                <Clock className="w-6 h-6 text-purple-500" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">Time Range</p>
                                <p className="text-sm font-semibold">
                                    {filters.startDate || filters.endDate ? 'Custom' : 'All Time'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="card mb-6">
                <div className="flex items-center gap-2 mb-4">
                    <Filter className="w-5 h-5 text-blue-500" />
                    <h2 className="text-xl font-semibold">Filters</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Action Type
                        </label>
                        <select
                            value={filters.action}
                            onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                            className="input-field"
                        >
                            {actionTypes.map(type => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Start Date
                        </label>
                        <input
                            type="date"
                            value={filters.startDate}
                            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                            className="input-field"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={filters.endDate}
                            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                            className="input-field"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Limit
                        </label>
                        <select
                            value={filters.limit}
                            onChange={(e) => setFilters({ ...filters, limit: e.target.value })}
                            className="input-field"
                        >
                            <option value="50">50</option>
                            <option value="100">100</option>
                            <option value="200">200</option>
                            <option value="500">500</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Logs Table */}
            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-800/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                    Timestamp
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                    User
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                    Action
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                    IP Address
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                    Details
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-gray-400">
                                        Loading logs...
                                    </td>
                                </tr>
                            ) : logsData?.logs?.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-gray-400">
                                        No logs found
                                    </td>
                                </tr>
                            ) : (
                                logsData?.logs?.map((log) => (
                                    <tr key={log._id} className="hover:bg-gray-800/30">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                            {formatDate(log.timestamp)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <div className="text-sm font-medium text-white">
                                                    {log.user?.name || 'Unknown'}
                                                </div>
                                                <div className="text-sm text-gray-400">
                                                    {log.user?.email}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getActionColor(log.action)}`}>
                                                {log.action.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                            {log.ipAddress || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-400">
                                            {log.details && Object.keys(log.details).length > 0 ? (
                                                <pre className="text-xs">
                                                    {JSON.stringify(log.details, null, 2)}
                                                </pre>
                                            ) : (
                                                'N/A'
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminLogs;

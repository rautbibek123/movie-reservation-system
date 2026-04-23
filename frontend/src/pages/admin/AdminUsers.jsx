import React, { useEffect, useState } from 'react';
import { adminService } from '../../services';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await adminService.getAllUsers();
            setUsers(data.users || []);
        } catch (err) {
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleToggleActive = async (user) => {
        const newStatus = !user.isActive;
        if (!window.confirm(`Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} this user?`)) return;

        try {
            await adminService.setUserActive(user._id, newStatus);
            fetchUsers();
        } catch (err) {
            alert('Failed to update user status');
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Admin - Users Management</h1>
            {error && <p className="text-red-500 mb-2">{error}</p>}

            {loading ? (
                <p>Loading...</p>
            ) : (
                <table className="admin-table w-full text-left">
                    <thead className="bg-gray-800">
                        <tr>
                            <th className="p-2">Name</th>
                            <th className="p-2">Email</th>
                            <th className="p-2">Role</th>
                            <th className="p-2">Joined</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id} className="border-b border-gray-700">
                                <td className="p-2">{user.name}</td>
                                <td className="p-2">{user.email}</td>
                                <td className="p-2 capitalize">{user.role}</td>
                                <td className="p-2">{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td className="p-2">
                                    <span className={`px-2 py-1 rounded text-xs ${user.isActive ? 'bg-green-600' : 'bg-red-600'}`}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="p-2">
                                    <button
                                        className={`text-sm underline ${user.isActive ? 'text-red-400 hover:text-red-300' : 'text-green-400 hover:text-green-300'}`}
                                        onClick={() => handleToggleActive(user)}
                                    >
                                        {user.isActive ? 'Deactivate' : 'Activate'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default AdminUsers;

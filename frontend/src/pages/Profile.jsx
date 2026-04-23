import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useMutation } from '@tanstack/react-query';
import { User, Mail, Phone, Save, LogOut, Lock, Eye, EyeOff } from 'lucide-react';
import { authService } from '../services';
import { logout, setCredentials } from '../store/authSlice';
import toast from 'react-hot-toast';
import BackButton from '../components/common/BackButton';

const Profile = () => {
    const dispatch = useDispatch();
    const user = useSelector((state) => state.auth.user);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
    });
    const [countryCode, setCountryCode] = useState('+91');

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    useEffect(() => {
        if (user) {
            // Split phone into code and number if possible
            let phone = user.phone || '';
            let code = '+91';

            // Check if phone starts with a known code
            const countryCodes = ['+91', '+1', '+44', '+61', '+81', '+86', '+971', '+977'];
            for (const c of countryCodes) {
                if (phone.startsWith(c)) {
                    code = c;
                    phone = phone.slice(c.length).trim();
                    break;
                }
            }

            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: phone,
            });
            setCountryCode(code);
        }
    }, [user]);

    const countryCodes = [
        { code: '+91', country: 'IN' },
        { code: '+1', country: 'US' },
        { code: '+44', country: 'UK' },
        { code: '+61', country: 'AU' },
        { code: '+81', country: 'JP' },
        { code: '+86', country: 'CN' },
        { code: '+971', country: 'AE' },
        { code: '+977', country: 'NP' },
    ];

    const updateMutation = useMutation({
        mutationFn: (data) => authService.updateProfile(data),
        onSuccess: (data) => {
            dispatch(setCredentials(data));
            toast.success('Profile updated successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        },
    });

    const changePasswordMutation = useMutation({
        mutationFn: (data) => authService.changePassword(data),
        onSuccess: () => {
            toast.success('Password changed successfully');
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to change password');
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const phoneWithCode = formData.phone ? `${countryCode}${formData.phone}` : '';
        updateMutation.mutate({
            ...formData,
            phone: phoneWithCode,
        });
    };

    const handlePasswordChange = (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        changePasswordMutation.mutate({
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword,
        });
    };

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully');
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <BackButton />
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold gradient-text mb-2">My Profile</h1>
                    <p className="text-gray-400">Manage your account details</p>
                </div>

                <div className="space-y-6">
                    {/* Profile Information */}
                    <div className="card">
                        <h2 className="text-2xl font-semibold mb-6">Profile Information</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        className="input-field !pl-12"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="email"
                                        disabled
                                        className="input-field !pl-12 opacity-50 cursor-not-allowed"
                                        value={formData.email}
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Phone Number
                                </label>
                                <div className="flex gap-2">
                                    <div className="relative w-28">
                                        <select
                                            className="input-field px-2 py-3 appearance-none cursor-pointer"
                                            value={countryCode}
                                            onChange={(e) => setCountryCode(e.target.value)}
                                        >
                                            {countryCodes.map((c) => (
                                                <option key={c.code} value={c.code} className="bg-gray-900 text-white">
                                                    {c.code} ({c.country})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="relative flex-1">
                                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="tel"
                                            className="input-field !pl-12"
                                            placeholder="Enter phone number"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={updateMutation.isPending}
                                className="w-full btn-primary flex items-center justify-center space-x-2"
                            >
                                {updateMutation.isPending ? (
                                    <div className="spinner" />
                                ) : (
                                    <>
                                        <Save className="w-5 h-5" />
                                        <span>Save Changes</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Change Password */}
                    <div className="card">
                        <h2 className="text-2xl font-semibold mb-6">Change Password</h2>
                        <form onSubmit={handlePasswordChange} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Current Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type={showPasswords.current ? "text" : "password"}
                                        className="input-field !pl-12 !pr-12"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
                                    >
                                        {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    New Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type={showPasswords.new ? "text" : "password"}
                                        className="input-field !pl-12 !pr-12"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
                                    >
                                        {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Confirm New Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type={showPasswords.confirm ? "text" : "password"}
                                        className="input-field !pl-12 !pr-12"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
                                    >
                                        {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={changePasswordMutation.isPending}
                                className="w-full btn-primary flex items-center justify-center space-x-2"
                            >
                                {changePasswordMutation.isPending ? (
                                    <div className="spinner" />
                                ) : (
                                    <>
                                        <Lock className="w-5 h-5" />
                                        <span>Change Password</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Logout */}
                    <div className="card">
                        <button
                            onClick={handleLogout}
                            className="w-full btn-secondary flex items-center justify-center space-x-2 text-red-400 hover:bg-red-500/10 hover:text-red-300 hover:border-red-500/30"
                        >
                            <LogOut className="w-5 h-5" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;

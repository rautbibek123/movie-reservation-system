import React, { useEffect, useState } from 'react';
import { adminService } from '../../services';

const AdminCoupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState(null);

    const [formData, setFormData] = useState({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: '',
        minAmount: 0,
        maxDiscount: '',
        validFrom: '',
        validUntil: '',
        usageLimit: '',
        status: 'active'
    });

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const data = await adminService.getAllCoupons();
            setCoupons(data.coupons || []);
        } catch (err) {
            setError('Failed to load coupons');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const openModal = (coupon = null) => {
        setEditingCoupon(coupon);
        if (coupon) {
            setFormData({
                code: coupon.code || '',
                description: coupon.description || '',
                discountType: coupon.discountType || 'percentage',
                discountValue: coupon.discountValue || '',
                minAmount: coupon.minAmount || 0,
                maxDiscount: coupon.maxDiscount || '',
                validFrom: coupon.validFrom ? coupon.validFrom.split('T')[0] : '',
                validUntil: coupon.validUntil ? coupon.validUntil.split('T')[0] : '',
                usageLimit: coupon.usageLimit || '',
                status: coupon.status || 'active'
            });
        } else {
            setFormData({
                code: '',
                description: '',
                discountType: 'percentage',
                discountValue: '',
                minAmount: 0,
                maxDiscount: '',
                validFrom: '',
                validUntil: '',
                usageLimit: '',
                status: 'active'
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCoupon(null);
    };

    const handleChange = e => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingCoupon) {
                await adminService.updateCoupon(editingCoupon._id, formData);
            } else {
                await adminService.createCoupon(formData);
            }
            await fetchCoupons();
            closeModal();
        } catch (err) {
            setError('Failed to save coupon');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async id => {
        if (!window.confirm('Delete this coupon?')) return;
        setLoading(true);
        try {
            await adminService.deleteCoupon(id);
            await fetchCoupons();
        } catch (err) {
            setError('Failed to delete coupon');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Admin - Coupons Management</h1>
            {error && <p className="text-red-500 mb-2">{error}</p>}
            <button className="btn-primary mb-4" onClick={() => openModal()}>Add New Coupon</button>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <table className="admin-table w-full text-left">
                    <thead className="bg-gray-800">
                        <tr>
                            <th className="p-2">Code</th>
                            <th className="p-2">Discount</th>
                            <th className="p-2">Valid Until</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {coupons.map(coupon => (
                            <tr key={coupon._id} className="border-b border-gray-700">
                                <td className="p-2 font-mono">{coupon.code}</td>
                                <td className="p-2">
                                    {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                                </td>
                                <td className="p-2">{coupon.validUntil?.split('T')[0]}</td>
                                <td className="p-2">
                                    <span className={`px-2 py-1 rounded text-xs ${coupon.status === 'active' ? 'bg-green-600' : 'bg-red-600'}`}>
                                        {coupon.status}
                                    </span>
                                </td>
                                <td className="p-2 space-x-2">
                                    <button className="btn-secondary" onClick={() => openModal(coupon)}>Edit</button>
                                    <button className="btn-danger" onClick={() => handleDelete(coupon._id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4">
                    <div className="bg-gray-900 rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-700">
                        <div className="p-6 border-b border-gray-700">
                            <h2 className="text-xl font-semibold">{editingCoupon ? 'Edit Coupon' : 'Add New Coupon'}</h2>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <form id="couponForm" onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Coupon Code</label>
                                        <input name="code" placeholder="SUMMER2025" value={formData.code} onChange={handleChange} className="input-field w-full uppercase" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Status</label>
                                        <select name="status" value={formData.status} onChange={handleChange} className="input-field w-full">
                                            <option value="active">Active</option>
                                            <option value="expired">Expired</option>
                                            <option value="disabled">Disabled</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-gray-400">Description</label>
                                    <textarea name="description" placeholder="Coupon description..." value={formData.description} onChange={handleChange} className="input-field w-full" rows={2} />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Discount Type</label>
                                        <select name="discountType" value={formData.discountType} onChange={handleChange} className="input-field w-full">
                                            <option value="percentage">Percentage (%)</option>
                                            <option value="fixed">Fixed Amount (₹)</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Discount Value</label>
                                        <input name="discountValue" type="number" placeholder="10" value={formData.discountValue} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Min Order Amount</label>
                                        <input name="minAmount" type="number" placeholder="0" value={formData.minAmount} onChange={handleChange} className="input-field w-full" />
                                    </div>
                                    {formData.discountType === 'percentage' && (
                                        <div className="space-y-2">
                                            <label className="text-sm text-gray-400">Max Discount</label>
                                            <input name="maxDiscount" type="number" placeholder="100" value={formData.maxDiscount} onChange={handleChange} className="input-field w-full" />
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Valid From</label>
                                        <input name="validFrom" type="date" value={formData.validFrom} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Valid Until</label>
                                        <input name="validUntil" type="date" value={formData.validUntil} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-gray-400">Usage Limit</label>
                                    <input name="usageLimit" type="number" placeholder="Leave blank for unlimited" value={formData.usageLimit} onChange={handleChange} className="input-field w-full" />
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-gray-700 bg-gray-900 flex justify-end space-x-3 rounded-b-lg">
                            <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
                            <button type="submit" form="couponForm" className="btn-primary px-6">{editingCoupon ? 'Update Coupon' : 'Create Coupon'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminCoupons;

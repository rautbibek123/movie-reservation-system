import React, { useEffect, useState } from 'react';
import { adminService } from '../../services';

const AdminTheaters = () => {
    const [theaters, setTheaters] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingTheater, setEditingTheater] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        city: '',
        state: '',
        phone: '',
        email: '',
        status: 'active',
        amenities: {
            parking: false,
            foodCourt: false,
            wheelchairAccess: false,
            reclinerSeats: false
        },
        screens: []
    });

    const fetchTheaters = async () => {
        setLoading(true);
        try {
            const data = await adminService.getAllTheaters();
            setTheaters(data.theaters || []);
        } catch (err) {
            setError('Failed to load theaters');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTheaters();
    }, []);

    const openModal = (theater = null) => {
        setEditingTheater(theater);
        if (theater) {
            setFormData({
                name: theater.name || '',
                city: theater.address?.city || '',
                state: theater.address?.state || '',
                phone: theater.phone || '',
                email: theater.email || '',
                status: theater.status || 'active',
                amenities: {
                    parking: theater.amenities?.parking || false,
                    foodCourt: theater.amenities?.foodCourt || false,
                    wheelchairAccess: theater.amenities?.wheelchairAccess || false,
                    reclinerSeats: theater.amenities?.reclinerSeats || false
                },
                screens: theater.screens || []
            });
        } else {
            setFormData({
                name: '',
                city: '',
                state: '',
                phone: '',
                email: '',
                status: 'active',
                amenities: {
                    parking: false,
                    foodCourt: false,
                    wheelchairAccess: false,
                    reclinerSeats: false
                },
                screens: []
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingTheater(null);
    };

    const handleChange = e => {
        const { name, value, type, checked } = e.target;
        if (type === 'checkbox') {
            setFormData(prev => ({
                ...prev,
                amenities: {
                    ...prev.amenities,
                    [name]: checked
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);

        // Construct payload to match backend schema
        const payload = {
            name: formData.name,
            address: {
                city: formData.city,
                state: formData.state,
                country: 'India' // Default
            },
            phone: formData.phone,
            email: formData.email,
            status: formData.status,
            amenities: formData.amenities,
            // Default location to 0,0 if not provided (backend requires it)
            location: {
                type: 'Point',
                coordinates: [0, 0]
            },
            screens: formData.screens
        };

        try {
            if (editingTheater) {
                await adminService.updateTheater(editingTheater._id, payload);
            } else {
                await adminService.createTheater(payload);
            }
            await fetchTheaters();
            closeModal();
        } catch (err) {
            setError('Failed to save theater');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async id => {
        if (!window.confirm('Delete this theater?')) return;
        setLoading(true);
        try {
            await adminService.deleteTheater(id);
            await fetchTheaters();
        } catch (err) {
            setError('Failed to delete theater');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Admin - Theaters Management</h1>
            {error && <p className="text-red-500 mb-2">{error}</p>}
            <button className="btn-primary mb-4" onClick={() => openModal()}>Add New Theater</button>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <table className="admin-table w-full text-left">
                    <thead className="bg-gray-800">
                        <tr>
                            <th className="p-2">Name</th>
                            <th className="p-2">City</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {theaters.map(theater => (
                            <tr key={theater._id} className="border-b border-gray-700">
                                <td className="p-2">{theater.name}</td>
                                <td className="p-2">{theater.address?.city}</td>
                                <td className="p-2">
                                    <span className={`px-2 py-1 rounded text-xs ${theater.status === 'active' ? 'bg-green-600' : 'bg-red-600'}`}>
                                        {theater.status}
                                    </span>
                                </td>
                                <td className="p-2 space-x-2">
                                    <button className="btn-secondary" onClick={() => openModal(theater)}>Edit</button>
                                    <button className="btn-danger" onClick={() => handleDelete(theater._id)}>Delete</button>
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
                            <h2 className="text-xl font-semibold">{editingTheater ? 'Edit Theater' : 'Add New Theater'}</h2>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <form id="theaterForm" onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Theater Name</label>
                                        <input name="name" placeholder="PVR Cinemas" value={formData.name} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Status</label>
                                        <select name="status" value={formData.status} onChange={handleChange} className="input-field w-full">
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">City</label>
                                        <input name="city" placeholder="Mumbai" value={formData.city} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">State</label>
                                        <input name="state" placeholder="Maharashtra" value={formData.state} onChange={handleChange} className="input-field w-full" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Phone</label>
                                        <input name="phone" placeholder="+91 9876543210" value={formData.phone} onChange={handleChange} className="input-field w-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Email</label>
                                        <input name="email" placeholder="contact@theater.com" value={formData.email} onChange={handleChange} className="input-field w-full" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="font-semibold text-sm text-gray-300">Amenities</p>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <label className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white cursor-pointer">
                                            <input type="checkbox" name="parking" checked={formData.amenities.parking} onChange={handleChange} />
                                            <span>Parking</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white cursor-pointer">
                                            <input type="checkbox" name="foodCourt" checked={formData.amenities.foodCourt} onChange={handleChange} />
                                            <span>Food Court</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white cursor-pointer">
                                            <input type="checkbox" name="wheelchairAccess" checked={formData.amenities.wheelchairAccess} onChange={handleChange} />
                                            <span>Wheelchair</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white cursor-pointer">
                                            <input type="checkbox" name="reclinerSeats" checked={formData.amenities.reclinerSeats} onChange={handleChange} />
                                            <span>Recliner</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="space-y-3 bg-gray-800 p-4 rounded border border-gray-700">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold text-sm text-gray-300">Screens Configuration</p>
                                        <button type="button" className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded transition-colors" onClick={() => {
                                            setFormData(prev => ({
                                                ...prev,
                                                screens: [...prev.screens, { name: '', screenNumber: prev.screens.length + 1, capacity: 100, screenType: '2D' }]
                                            }));
                                        }}>+ Add Screen</button>
                                    </div>

                                    <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                        {formData.screens.map((screen, index) => (
                                            <div key={index} className="flex flex-col md:flex-row gap-2 items-start bg-gray-900 p-3 rounded border border-gray-700 relative group">
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 flex-1 w-full">
                                                    <div className="space-y-1">
                                                        <label className="text-xs text-gray-500">Name</label>
                                                        <input
                                                            placeholder="Audi 1"
                                                            value={screen.name}
                                                            onChange={e => {
                                                                const newScreens = [...formData.screens];
                                                                newScreens[index].name = e.target.value;
                                                                setFormData(prev => ({ ...prev, screens: newScreens }));
                                                            }}
                                                            className="input-field text-xs w-full py-1"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-xs text-gray-500">Type</label>
                                                        <select
                                                            value={screen.screenType}
                                                            onChange={e => {
                                                                const newScreens = [...formData.screens];
                                                                newScreens[index].screenType = e.target.value;
                                                                setFormData(prev => ({ ...prev, screens: newScreens }));
                                                            }}
                                                            className="input-field text-xs w-full py-1"
                                                        >
                                                            <option value="2D">2D</option>
                                                            <option value="3D">3D</option>
                                                            <option value="IMAX">IMAX</option>
                                                            <option value="4DX">4DX</option>
                                                        </select>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-xs text-gray-500">Capacity</label>
                                                        <input
                                                            type="number"
                                                            placeholder="100"
                                                            value={screen.capacity}
                                                            onChange={e => {
                                                                const newScreens = [...formData.screens];
                                                                newScreens[index].capacity = parseInt(e.target.value) || 0;
                                                                setFormData(prev => ({ ...prev, screens: newScreens }));
                                                            }}
                                                            className="input-field text-xs w-full py-1"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="flex items-end pb-1">
                                                        <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded">#{screen.screenNumber}</span>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="absolute top-1 right-1 text-gray-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    onClick={() => {
                                                        const newScreens = formData.screens.filter((_, i) => i !== index);
                                                        setFormData(prev => ({ ...prev, screens: newScreens }));
                                                    }}
                                                    title="Remove Screen"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                        {formData.screens.length === 0 && (
                                            <div className="text-center py-4 text-gray-500 text-sm bg-gray-900/50 rounded border border-dashed border-gray-700">
                                                No screens added yet. Click "+ Add Screen" to start.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-gray-700 bg-gray-900 flex justify-end space-x-3 rounded-b-lg">
                            <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
                            <button type="submit" form="theaterForm" className="btn-primary px-6">{editingTheater ? 'Update Theater' : 'Create Theater'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminTheaters;

import React, { useEffect, useState } from 'react';
import { adminService } from '../../services';

const AdminFood = () => {
    const [foodItems, setFoodItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingFood, setEditingFood] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'popcorn',
        price: '',
        imageUrl: '',
        isAvailable: true,
        dietary: {
            vegetarian: false,
            vegan: false,
            glutenFree: false
        }
    });

    const fetchFood = async () => {
        setLoading(true);
        try {
            const data = await adminService.getAllFood();
            setFoodItems(data.foodItems || data || []); // Handle different response structures
        } catch (err) {
            setError('Failed to load food items');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFood();
    }, []);

    const openModal = (food = null) => {
        setEditingFood(food);
        if (food) {
            setFormData({
                name: food.name || '',
                description: food.description || '',
                category: food.category || 'popcorn',
                price: food.price || '',
                imageUrl: food.imageUrl || '',
                isAvailable: food.isAvailable !== undefined ? food.isAvailable : true,
                dietary: {
                    vegetarian: food.dietary?.vegetarian || false,
                    vegan: food.dietary?.vegan || false,
                    glutenFree: food.dietary?.glutenFree || false
                }
            });
        } else {
            setFormData({
                name: '',
                description: '',
                category: 'popcorn',
                price: '',
                imageUrl: '',
                isAvailable: true,
                dietary: {
                    vegetarian: false,
                    vegan: false,
                    glutenFree: false
                }
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingFood(null);
    };

    const handleChange = e => {
        const { name, value, type, checked } = e.target;
        if (type === 'checkbox') {
            if (name === 'isAvailable') {
                setFormData(prev => ({ ...prev, isAvailable: checked }));
            } else {
                setFormData(prev => ({
                    ...prev,
                    dietary: {
                        ...prev.dietary,
                        [name]: checked
                    }
                }));
            }
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingFood) {
                await adminService.updateFood(editingFood._id, formData);
            } else {
                await adminService.createFood(formData);
            }
            await fetchFood();
            closeModal();
        } catch (err) {
            setError('Failed to save food item');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async id => {
        if (!window.confirm('Delete this food item?')) return;
        setLoading(true);
        try {
            await adminService.deleteFood(id);
            await fetchFood();
        } catch (err) {
            setError('Failed to delete food item');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Admin - Food Management</h1>
            {error && <p className="text-red-500 mb-2">{error}</p>}
            <button className="btn-primary mb-4" onClick={() => openModal()}>Add New Item</button>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <table className="admin-table w-full text-left">
                    <thead className="bg-gray-800">
                        <tr>
                            <th className="p-2">Name</th>
                            <th className="p-2">Category</th>
                            <th className="p-2">Price</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {foodItems.map(food => (
                            <tr key={food._id} className="border-b border-gray-700">
                                <td className="p-2">{food.name}</td>
                                <td className="p-2 capitalize">{food.category}</td>
                                <td className="p-2">₹{food.price}</td>
                                <td className="p-2">
                                    <span className={`px-2 py-1 rounded text-xs ${food.isAvailable ? 'bg-green-600' : 'bg-red-600'}`}>
                                        {food.isAvailable ? 'Available' : 'Unavailable'}
                                    </span>
                                </td>
                                <td className="p-2 space-x-2">
                                    <button className="btn-secondary" onClick={() => openModal(food)}>Edit</button>
                                    <button className="btn-danger" onClick={() => handleDelete(food._id)}>Delete</button>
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
                            <h2 className="text-xl font-semibold">{editingFood ? 'Edit Item' : 'Add New Item'}</h2>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <form id="foodForm" onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Name</label>
                                        <input name="name" placeholder="Popcorn, Soda, etc." value={formData.name} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Category</label>
                                        <select name="category" value={formData.category} onChange={handleChange} className="input-field w-full">
                                            <option value="popcorn">Popcorn</option>
                                            <option value="drinks">Drinks</option>
                                            <option value="snacks">Snacks</option>
                                            <option value="combo">Combo</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-gray-400">Description</label>
                                    <textarea name="description" placeholder="Item description..." value={formData.description} onChange={handleChange} className="input-field w-full" rows={2} />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Price (₹)</label>
                                        <input name="price" type="number" placeholder="150" value={formData.price} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Image URL</label>
                                        <input name="imageUrl" placeholder="https://example.com/image.jpg" value={formData.imageUrl} onChange={handleChange} className="input-field w-full" />
                                    </div>
                                </div>

                                <div className="space-y-3 bg-gray-800 p-4 rounded border border-gray-700">
                                    <div className="flex items-center justify-between">
                                        <p className="font-semibold text-sm text-gray-300">Availability & Dietary</p>
                                        <label className="flex items-center space-x-2 text-sm">
                                            <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} />
                                            <span className={formData.isAvailable ? 'text-green-400' : 'text-gray-400'}>Available for Sale</span>
                                        </label>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4 pt-2">
                                        <label className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white cursor-pointer">
                                            <input type="checkbox" name="vegetarian" checked={formData.dietary.vegetarian} onChange={handleChange} />
                                            <span>Vegetarian</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white cursor-pointer">
                                            <input type="checkbox" name="vegan" checked={formData.dietary.vegan} onChange={handleChange} />
                                            <span>Vegan</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white cursor-pointer">
                                            <input type="checkbox" name="glutenFree" checked={formData.dietary.glutenFree} onChange={handleChange} />
                                            <span>Gluten Free</span>
                                        </label>
                                    </div>
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-gray-700 bg-gray-900 flex justify-end space-x-3 rounded-b-lg">
                            <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
                            <button type="submit" form="foodForm" className="btn-primary px-6">{editingFood ? 'Update Item' : 'Create Item'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminFood;

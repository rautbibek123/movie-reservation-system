import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { foodService } from '../services';
import { useDispatch } from 'react-redux';
import { setFoodItems } from '../store/bookingSlice';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/common/BackButton';

const FoodSelection = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { data: foods, isLoading, error } = useQuery({
        queryKey: ['foodItems'],
        queryFn: () => foodService.getFoodItems()
    });
    const [selected, setSelected] = useState([]);

    if (isLoading) return <div className="text-center py-12">Loading food items...</div>;
    if (error) return <div className="text-center py-12 text-red-500">Failed to load food items.</div>;

    const toggleFood = (item) => {
        if (selected.includes(item._id)) {
            setSelected(selected.filter((id) => id !== item._id));
        } else {
            setSelected([...selected, item._id]);
        }
    };

    const handleProceed = () => {
        const selectedFoods = foods.filter(f => selected.includes(f._id)).map(f => ({ ...f, quantity: 1 }));
        dispatch(setFoodItems(selectedFoods));
        navigate('/checkout');
    };

    const handleSkip = () => {
        dispatch(setFoodItems([])); // Set empty food items
        navigate('/checkout');
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <BackButton />
            <h1 className="text-4xl font-bold gradient-text mb-8">Select Snacks</h1>
            <p className="text-gray-400 mb-6">Add some snacks to your order (optional)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {foods?.map((item) => (
                    <button
                        key={item._id}
                        className={`group relative overflow-hidden rounded-xl border transition-all duration-300 hover:shadow-lg text-left ${selected.includes(item._id)
                            ? 'bg-gray-800 border-yellow-500 ring-1 ring-yellow-500'
                            : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                            }`}
                        onClick={() => toggleFood(item)}
                    >
                        {/* Image Container */}
                        <div className="aspect-video w-full overflow-hidden bg-gray-800">
                            <img
                                src={item.imageUrl || 'https://images.unsplash.com/photo-1572177191856-3cde618dee1f?auto=format&fit=crop&q=80&w=800'}
                                alt={item.name}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://images.unsplash.com/photo-1572177191856-3cde618dee1f?auto=format&fit=crop&q=80&w=800';
                                }}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                            />
                            {/* Selection Indicator */}
                            {selected.includes(item._id) && (
                                <div className="absolute top-2 right-2 bg-yellow-500 text-black p-1 rounded-full shadow-lg">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold text-lg text-white group-hover:text-yellow-400 transition-colors line-clamp-1">{item.name}</h3>
                                <span className="text-yellow-400 font-bold">₹{item.price}</span>
                            </div>
                            <p className="text-sm text-gray-400 line-clamp-2 mb-3">{item.description || item.category}</p>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-2">
                                {item.dietary?.vegetarian && (
                                    <span className="px-2 py-0.5 rounded text-[10px] bg-green-900/50 text-green-400 border border-green-800">VEG</span>
                                )}
                                {item.category && (
                                    <span className="px-2 py-0.5 rounded text-[10px] bg-gray-800 text-gray-400 border border-gray-700 uppercase">{item.category}</span>
                                )}
                            </div>
                        </div>
                    </button>
                ))}
            </div>
            <div className="flex gap-4 mt-6">
                <button
                    className="btn-secondary flex-1"
                    onClick={handleSkip}
                >
                    Skip for now
                </button>
                <button
                    className="btn-primary flex-1"
                    onClick={handleProceed}
                    disabled={selected.length === 0}
                >
                    Continue to Checkout {selected.length > 0 && `(${selected.length} items)`}
                </button>
            </div>
        </div>
    );
};

export default FoodSelection;

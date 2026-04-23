import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    movie: null,
    showtime: null,
    theater: null,
    selectedSeats: [],
    foodItems: [],
    coupon: null,
    pricing: {
        subtotal: 0,
        convenienceFee: 0,
        taxes: 0,
        discount: 0,
        total: 0,
    },
};

const bookingSlice = createSlice({
    name: 'booking',
    initialState,
    reducers: {
        setMovie: (state, action) => {
            state.movie = action.payload;
        },
        setShowtime: (state, action) => {
            state.showtime = action.payload;
        },
        setTheater: (state, action) => {
            state.theater = action.payload;
        },
        setSelectedSeats: (state, action) => {
            state.selectedSeats = action.payload;
            // Recalculate pricing
            const seatSubtotal = action.payload.reduce((total, seat) => total + seat.price, 0);
            const foodSubtotal = state.foodItems.reduce((total, item) => total + (item.price * item.quantity), 0);
            const subtotal = seatSubtotal + foodSubtotal;
            const convenienceFee = (action.payload.length * 20) + (subtotal * 0.02);
            const taxes = (subtotal + convenienceFee) * 0.18;
            const discount = state.coupon?.discount || 0;
            const total = subtotal + convenienceFee + taxes - discount;

            state.pricing = {
                subtotal: Math.round(subtotal * 100) / 100,
                convenienceFee: Math.round(convenienceFee * 100) / 100,
                taxes: Math.round(taxes * 100) / 100,
                discount: Math.round(discount * 100) / 100,
                total: Math.round(total * 100) / 100,
            };
        },
        addSeat: (state, action) => {
            state.selectedSeats.push(action.payload);
        },
        removeSeat: (state, action) => {
            state.selectedSeats = state.selectedSeats.filter(seat => seat._id !== action.payload);
        },
        setFoodItems: (state, action) => {
            state.foodItems = action.payload;
        },
        addFoodItem: (state, action) => {
            const existingItem = state.foodItems.find(item => item._id === action.payload._id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                state.foodItems.push({ ...action.payload, quantity: 1 });
            }
        },
        removeFoodItem: (state, action) => {
            state.foodItems = state.foodItems.filter(item => item._id !== action.payload);
        },
        updateFoodQuantity: (state, action) => {
            const item = state.foodItems.find(item => item._id === action.payload.id);
            if (item) {
                item.quantity = action.payload.quantity;
                if (item.quantity <= 0) {
                    state.foodItems = state.foodItems.filter(i => i._id !== action.payload.id);
                }
            }
        },
        setCoupon: (state, action) => {
            state.coupon = action.payload;
        },
        clearBooking: () => {
            return initialState;
        },
    },
});

export const {
    setMovie,
    setShowtime,
    setTheater,
    setSelectedSeats,
    addSeat,
    removeSeat,
    setFoodItems,
    addFoodItem,
    removeFoodItem,
    updateFoodQuantity,
    setCoupon,
    clearBooking,
} = bookingSlice.actions;

export default bookingSlice.reducer;

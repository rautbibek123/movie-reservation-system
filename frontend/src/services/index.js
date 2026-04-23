import api from './api';

export const authService = {
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getProfile: async () => {
        const response = await api.get('/auth/profile');
        return response.data;
    },

    updateProfile: async (userData) => {
        const response = await api.put('/auth/profile', userData);
        return response.data;
    },

    updateProfile: async (data) => {
        const response = await api.put('/auth/profile', data);
        return response.data;
    },

    changePassword: async (data) => {
        const response = await api.put('/auth/change-password', data);
        return response.data;
    },

    forgotPassword: async (email) => {
        const response = await api.post('/auth/forgot-password', { email });
        return response.data;
    },

    resetPassword: async (token, newPassword) => {
        const response = await api.post('/auth/reset-password', { token, newPassword });
        return response.data;
    },

    verifyOTP: async (email, otp) => {
        const response = await api.post('/auth/verify-otp', { email, otp });
        return response.data;
    },

    resendOTP: async (email) => {
        const response = await api.post('/auth/resend-otp', { email });
        return response.data;
    },
};

export const movieService = {
    getMovies: async (params) => {
        const response = await api.get('/movies', { params });
        return response.data;
    },

    getMovieById: async (id) => {
        const response = await api.get(`/movies/${id}`);
        return response.data.movie;
    },
};

export const theaterService = {
    getTheaters: async (params) => {
        const response = await api.get('/theaters', { params });
        return response.data;
    },

    getNearbyTheaters: async (longitude, latitude, maxDistance) => {
        const response = await api.get('/theaters/nearby', {
            params: { longitude, latitude, maxDistance },
        });
        return response.data;
    },

    getTheaterById: async (id) => {
        const response = await api.get(`/theaters/${id}`);
        return response.data.theater;
    },
};

export const showtimeService = {
    getShowtimes: async (params) => {
        const response = await api.get('/showtimes', { params });
        return response.data;
    },

    getShowtimeById: async (id) => {
        const response = await api.get(`/showtimes/${id}`);
        return response.data.showtime;
    },
};

export const seatService = {
    getSeatMap: async (showtimeId) => {
        const response = await api.get(`/seats/showtime/${showtimeId}`);
        return response.data.seats;
    },

    lockSeats: async (seatIds, showtimeId) => {
        const response = await api.post('/seats/lock', { seatIds, showtimeId });
        return response.data;
    },

    unlockSeats: async (seatIds, showtimeId) => {
        const response = await api.post('/seats/unlock', { seatIds, showtimeId });
        return response.data;
    },

    getBestAvailable: async (showtimeId, count, category) => {
        const response = await api.get(`/seats/best-available/${showtimeId}`, {
            params: { count, category },
        });
        return response.data;
    },
};

export const bookingService = {
    createBooking: async (bookingData) => {
        const response = await api.post('/bookings', bookingData);
        return response.data;
    },

    getBookings: async (status) => {
        const response = await api.get('/bookings', { params: { status } });
        return response.data.bookings;
    },

    getBookingById: async (id) => {
        const response = await api.get(`/bookings/${id}`);
        return response.data.booking;
    },

    cancelBooking: async (id) => {
        const response = await api.post(`/bookings/${id}/cancel`);
        return response.data;
    },

    getTicket: async (id) => {
        const response = await api.get(`/bookings/${id}/ticket`);
        return response.data;
    },
};

export const foodService = {
    getFoodItems: async (params) => {
        const response = await api.get('/food', { params });
        return response.data.foodItems;
    },
};

export const couponService = {
    validateCoupon: async (code, amount) => {
        const response = await api.post('/coupons/validate', { code, amount });
        return response.data;
    },
};

export const adminService = {
    // Dashboard stats
    getDashboard: async () => {
        const response = await api.get('/admin/dashboard');
        return response.data;
    },
    // Bookings management
    getAllBookings: async (params) => {
        const response = await api.get('/admin/bookings', { params });
        return response.data.bookings;
    },
    updateBookingStatus: async (id, status) => {
        const response = await api.put(`/admin/bookings/${id}/status`, { status });
        return response.data;
    },
    // Movies CRUD
    createMovie: async (data) => {
        const response = await api.post('/admin/movies', data);
        return response.data;
    },
    updateMovie: async (id, data) => {
        const response = await api.put(`/admin/movies/${id}`, data);
        return response.data;
    },
    deleteMovie: async (id) => {
        const response = await api.delete(`/admin/movies/${id}`);
        return response.data;
    },
    // Theaters CRUD
    createTheater: async (data) => {
        const response = await api.post('/admin/theaters', data);
        return response.data;
    },
    updateTheater: async (id, data) => {
        const response = await api.put(`/admin/theaters/${id}`, data);
        return response.data;
    },
    deleteTheater: async (id) => {
        const response = await api.delete(`/admin/theaters/${id}`);
        return response.data;
    },
    // Showtimes CRUD
    createShowtime: async (data) => {
        const response = await api.post('/admin/showtimes', data);
        return response.data;
    },
    updateShowtime: async (id, data) => {
        const response = await api.put(`/admin/showtimes/${id}`, data);
        return response.data;
    },
    deleteShowtime: async (id) => {
        const response = await api.delete(`/admin/showtimes/${id}`);
        return response.data;
    },
    // Coupons CRUD
    createCoupon: async (data) => {
        const response = await api.post('/admin/coupons', data);
        return response.data;
    },
    updateCoupon: async (id, data) => {
        const response = await api.put(`/admin/coupons/${id}`, data);
        return response.data;
    },
    deleteCoupon: async (id) => {
        const response = await api.delete(`/admin/coupons/${id}`);
        return response.data;
    },
    // Food CRUD
    createFood: async (data) => {
        const response = await api.post('/admin/food', data);
        return response.data;
    },
    updateFood: async (id, data) => {
        const response = await api.put(`/admin/food/${id}`, data);
        return response.data;
    },
    deleteFood: async (id) => {
        const response = await api.delete(`/admin/food/${id}`);
        return response.data;
    },
    // Users activation
    setUserActive: async (id, isActive) => {
        const response = await api.put(`/admin/users/${id}/active`, { isActive });
        return response.data;
    },

    // Get All Resources (using public or admin routes)
    getAllMovies: async () => {
        const response = await api.get('/movies');
        return response.data;
    },
    getAllTheaters: async () => {
        const response = await api.get('/theaters');
        return response.data;
    },
    getAllShowtimes: async () => {
        const response = await api.get('/showtimes');
        return response.data;
    },
    getAllCoupons: async () => {
        const response = await api.get('/coupons');
        return response.data;
    },
    getAllFood: async () => {
        const response = await api.get('/food');
        return response.data;
    },
    getAllUsers: async () => {
        const response = await api.get('/admin/users');
        return response.data;
    },
    getAnalytics: async () => {
        const response = await api.get('/admin/analytics');
        return response.data;
    },
    getRevenue: async (period = 'month') => {
        const response = await api.get('/admin/revenue', { params: { period } });
        return response.data;
    }
};


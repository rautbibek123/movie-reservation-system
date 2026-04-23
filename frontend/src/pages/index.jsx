// Export actual page components
export { default as Home } from './Home';
export { default as Movies } from './Movies';
export { default as MovieDetails } from './MovieDetails';

// Placeholder pages - To be implemented
import { Link } from 'react-router-dom';


export { default as ShowtimeSelection } from './ShowtimeSelection';

export { default as SeatSelection } from './SeatSelection';

export { default as FoodSelection } from './FoodSelection';
export { default as Checkout } from './Checkout';

export const PaymentSuccess = () => (
    <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-4xl font-bold gradient-text mb-4">Booking Successful!</h1>
            <p className="text-gray-400 mb-8">Your tickets have been booked successfully</p>
            <div className="flex gap-4 justify-center">
                <Link to="/bookings" className="btn-primary">View Bookings</Link>
                <Link to="/" className="btn-secondary">Back to Home</Link>
            </div>
        </div>
    </div>
);

export { default as MyBookings } from './MyBookings';

export { default as BookingDetails } from './BookingDetails';

export { default as Profile } from './Profile';
